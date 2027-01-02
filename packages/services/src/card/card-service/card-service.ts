import { Prisma, type PrismaCardPrint, prisma } from '@decksmith/db';
import { LegalityStatusSchema } from '@decksmith/schema/card/card';
import type { CardPrintSort } from '@decksmith/schema/card/card-print';
import {
  type CardSearchQuery,
  type CardSort,
  CardSortSchema,
  MatchOpSchema,
} from '@decksmith/schema/card/search';
import { CARD_NOT_FOUND } from '@decksmith/schema/errors/codes';
import { makeContainsPattern } from '@decksmith/utils';

import { ServiceError } from '../../errors.js';

import { buildPrintOrder } from './build-print-order.js';
import { printMatches } from './print-matches.js';

/**
 * A card with all its prints and faces — the value `getCardWithPrints` returns.
 *
 * Per ADR-0024 the service returns a plain (Prisma-shaped) domain value, not a
 * DTO; the `apps/api` card mapper converts it to `CardWithPrints` at the HTTP
 * boundary (ISO dates, etc.).
 */
export type CardWithPrintsRecord = Prisma.CardGetPayload<{
  include: { prints: true; faces: true };
}>;

/**
 * Loads a single card by its oracle ID, with every print and face.
 *
 * Prints come newest-first (release date desc, undated last); faces in reading
 * order (front = 0). Callers that need a custom print order use `getCardPrints`.
 *
 * @param oracleId - The card's Scryfall oracle ID
 * @returns The card with its prints and faces
 * @throws {ServiceError} CARD_NOT_FOUND if no card has this oracle ID
 */
export async function getCardWithPrints(oracleId: string): Promise<CardWithPrintsRecord> {
  const card = await prisma.card.findUnique({
    where: { oracleId },
    include: {
      prints: { orderBy: { releasedAt: { sort: 'desc', nulls: 'last' } } },
      faces: { orderBy: { faceIndex: 'asc' } },
    },
  });

  if (!card) {
    throw new ServiceError(CARD_NOT_FOUND, 'Card not found');
  }

  return card;
}

/**
 * Lists every print of a card, ordered by `sort`.
 *
 * A card always has at least one print (the sync creates cards from prints), so
 * an empty result means the oracle ID doesn't exist — surfaced as CARD_NOT_FOUND
 * rather than an empty list, in one query.
 *
 * @param oracleId - The card's Scryfall oracle ID
 * @param sort - `date` (newest first) or `name` (alphabetical by set name)
 * @returns The card's prints
 * @throws {ServiceError} CARD_NOT_FOUND if the card has no prints (i.e. doesn't exist)
 */
/**
 * Sort key → Prisma `orderBy`. Typed as `Record<CardPrintSort, …>` so adding a
 * value to `CardPrintSortSchema` forces a matching entry here (compile error
 * otherwise) — exhaustive by construction, and scales without touching the query.
 */
const PRINT_ORDER_BY: Record<CardPrintSort, Prisma.CardPrintOrderByWithRelationInput> = {
  date: { releasedAt: { sort: 'desc', nulls: 'last' } },
  name: { setName: { sort: 'asc', nulls: 'last' } },
};

export async function getCardPrints(
  oracleId: string,
  sort: CardPrintSort
): Promise<PrismaCardPrint[]> {
  const prints = await prisma.cardPrint.findMany({
    where: { oracleId },
    orderBy: PRINT_ORDER_BY[sort],
  });

  if (prints.length === 0) {
    throw new ServiceError(CARD_NOT_FOUND, 'Card not found');
  }

  return prints;
}

/** Max suggestions returned by autocomplete — a dropdown, not a result page. */
const AUTOCOMPLETE_LIMIT = 10;

/**
 * A raw autocomplete row as selected from the DB (snake_case, plain domain
 * value). The `apps/api` mapper turns it into a `CardSearchResult` (imageUrl null
 * — autocomplete has no thumbnail).
 */
export type AutocompleteRow = {
  oracle_id: string;
  name: string;
  mana_cost: string | null;
  type_line: string | null;
  colors: string[];
  cmc: number;
};

/**
 * Case-insensitive substring autocomplete on card name (e.g. "bolt" matches
 * "Lightning Bolt"), backed by the `cards_name_trgm_idx` trigram index.
 *
 * Results are ordered by where the term appears in the name (earliest first),
 * then alphabetically, and capped at {@link AUTOCOMPLETE_LIMIT}.
 *
 * The query value is bound as a parameter (never string-concatenated), so it
 * can't be interpreted as SQL. LIKE wildcards typed by the user (`%`, `_`) are
 * treated literally-enough for a search box — an accepted edge case.
 *
 * @param query - The (already length-validated) search term
 * @returns Up to 10 lightweight matching rows
 */
export async function autocompleteCards(query: string): Promise<AutocompleteRow[]> {
  const term = query.toLowerCase();

  return prisma.$queryRaw<AutocompleteRow[]>`
    SELECT oracle_id, name, mana_cost, type_line, colors, cmc
    FROM cards
    WHERE lower(name) LIKE ${makeContainsPattern(term)}
    ORDER BY position(${term} IN lower(name)), name
    LIMIT ${AUTOCOMPLETE_LIMIT}
  `;
}

/**
 * Resolves the effective sort for a search.
 *
 * An explicit `requested` sort always wins. With none, the default is
 * conditional: `relevance` ranks against the query text, so it only makes sense
 * when a query is present — otherwise browse newest-first (`released`), which
 * surfaces recent sets on the default `/cards` view (and is index-backed).
 *
 * @param requested - The sort asked for, or undefined
 * @param hasQuery - Whether the search has full-text query
 * @returns The sort to apply
 */
export function resolveSort(requested: CardSort | undefined, hasQuery: boolean): CardSort {
  if (requested) {
    return requested;
  }

  return hasQuery ? CardSortSchema.enum.relevance : CardSortSchema.enum.released;
}

/**
 * Weighted full-text expression over name (A) / type line (B) / oracle text (C).
 *
 * MUST stay byte-identical to the expression in `sql/card-search-indexes.sql`
 * (`cards_fts_idx`) — Postgres only uses the index when the query repeats the
 * same expression. Reused by both the WHERE match and the `ts_rank` sort.
 *
 * A function, not a module-level constant: evaluating `Prisma.sql` at import
 * time would run for every consumer of `@decksmith/services` (e.g. apps/api),
 * breaking any that mock `@decksmith/db` without `Prisma.sql`.
 */
function ftsExpression(): Prisma.Sql {
  return Prisma.sql`(
    setweight(to_tsvector('english', coalesce(name, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(type_line, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(oracle_text, '')), 'C')
  )`;
}

/**
 * Builds the dynamic `WHERE` clause from the active filters: one `Prisma.sql`
 * fragment per provided filter, joined with `AND`. Returns `Prisma.empty` when
 * nothing is filtered (browse-all). Values are bound as parameters — no injection.
 */
function buildSearchWhere(params: CardSearchQuery): Prisma.Sql {
  const conditions: Prisma.Sql[] = [];

  if (params.query) {
    conditions.push(Prisma.sql`${ftsExpression()} @@ plainto_tsquery('english', ${params.query})`);
  }
  if (params.colors?.length) {
    conditions.push(Prisma.sql`colors && ${params.colors}::text[]`);
  }
  if (params.rarities?.length) {
    conditions.push(Prisma.sql`rarities && ${params.rarities}::text[]`);
  }
  if (params.sets?.length) {
    conditions.push(Prisma.sql`sets && ${params.sets}::text[]`);
  }
  if (params.finishes?.length) {
    conditions.push(Prisma.sql`finishes && ${params.finishes}::text[]`);
  }
  // The three conditions above read lists kept on the card (ADR-0032): its editions, its
  // rarities, its finishes. Each is exact alone, and index-backed. Together they are not: a card
  // common in Lorwyn and rare elsewhere has both "lrw" and "rare". So two or more of them also
  // ask for one print that meets them all.
  const matches = printMatches(params);
  if (matches.length > 1) {
    conditions.push(
      Prisma.sql`EXISTS (SELECT 1 FROM card_prints p WHERE p.oracle_id = c.oracle_id AND ${Prisma.join(matches, ' AND ')})`
    );
  }
  if (params.identity?.length) {
    // Subset (the Commander sense): a card matches when its colour identity is contained
    // by the selected colours; colourless cards (empty identity) fit any selection. `C`
    // is the UI's sentinel for colourless-only, so it drops out of the allowed set,
    // leaving `<@ '{}'` — which matches only empty identities.
    const allowed = params.identity.filter((color) => color !== 'C');
    conditions.push(Prisma.sql`color_identity <@ ${allowed}::text[]`);
  }
  if (params.cmcMin !== undefined) {
    conditions.push(Prisma.sql`cmc >= ${params.cmcMin}`);
  }
  if (params.cmcMax !== undefined) {
    conditions.push(Prisma.sql`cmc <= ${params.cmcMax}`);
  }
  if (params.formats?.length) {
    // Legal in any of the formats (OR): one JSON lookup per format, parameterised through unnest.
    conditions.push(
      Prisma.sql`EXISTS (SELECT 1 FROM unnest(${params.formats}::text[]) AS f(format) WHERE legalities->>f.format = ${LegalityStatusSchema.enum.legal})`
    );
  }
  if (params.cardType?.length) {
    // A term matches as a case-insensitive substring of the type line. Terms are ANDed by default
    // (a type line accumulates them: "Legendary Creature"), ORed with `cardTypeOp=or`.
    const terms = params.cardType.map(
      (term) => Prisma.sql`lower(type_line) LIKE ${makeContainsPattern(term.toLowerCase())}`
    );
    conditions.push(
      params.cardTypeOp === MatchOpSchema.enum.or
        ? Prisma.sql`(${Prisma.join(terms, ' OR ')})`
        : Prisma.join(terms, ' AND ')
    );
  }
  if (params.oracle) {
    // A single case-insensitive substring on the oracle (rules) text — the whole phrase,
    // not split into terms. English-only (Scryfall default_cards); structured abilities are
    // the keyword filter's job.
    conditions.push(
      Prisma.sql`lower(oracle_text) LIKE ${makeContainsPattern(params.oracle.toLowerCase())}`
    );
  }
  if (params.keywords?.length) {
    // Exact-case array match against the aggregated `keywords` — the values come from the
    // `/cards/keywords` vocabulary (the DB's own distinct values), so no case folding is needed,
    // which keeps both operators on the `cards_keywords_idx` GIN index. `and` = contains all
    // (`@>`), `or` = overlaps any (`&&`).
    conditions.push(
      params.keywordsOp === MatchOpSchema.enum.and
        ? Prisma.sql`keywords @> ${params.keywords}::text[]`
        : Prisma.sql`keywords && ${params.keywords}::text[]`
    );
  }

  return conditions.length > 0
    ? Prisma.sql`WHERE ${Prisma.join(conditions, ' AND ')}`
    : Prisma.empty;
}

/**
 * Builds the ORDER BY fragment for the resolved sort, from a typed map (so a new sort value forces
 * an entry — exhaustive). `relevance` is the full-text score the search computes for each matching
 * card ({@link searchCards}).
 *
 * Every branch ends with `c.oracle_id ASC` as a deterministic tie-breaker: the primary keys
 * (release date, rank, name, cmc) all have ties, and without a unique last key Postgres orders tied
 * rows arbitrarily — which makes LIMIT/OFFSET pagination duplicate or drop rows across pages. The
 * `name`/`released` indexes carry the same trailing `oracle_id` so the sort stays index-backed.
 */
function buildOrderBy(sort: CardSort): Prisma.Sql {
  const orderBy: Record<CardSort, Prisma.Sql> = {
    relevance: Prisma.sql`c.relevance DESC, c.oracle_id ASC`,
    name: Prisma.sql`c.name ASC, c.oracle_id ASC`,
    cmc: Prisma.sql`c.cmc ASC, c.oracle_id ASC`,
    released: Prisma.sql`c.first_released_at DESC NULLS LAST, c.oracle_id ASC`,
  };

  return orderBy[sort];
}

/**
 * A raw card search row as selected from the DB (snake_case, plain domain
 * value). The `print_*`/`image_url`/`eur` columns are the displayed print —
 * the most-recent printing, or the most-recent one that matches the edition,
 * rarity and finish filters (ADR-0032, {@link buildPrintOrder}) — projected
 * onto the row so the grid never fetches a card's prints one by one. They are
 * nullable because the join is a LEFT JOIN (defensive: a card should always
 * have a print). The `apps/api` mapper turns the row into a `CardSearchResult`.
 */
export type CardSearchRow = {
  oracle_id: string;
  name: string;
  mana_cost: string | null;
  type_line: string | null;
  colors: string[];
  cmc: number;
  image_url: string | null;
  print_id: string | null;
  set_code: string | null;
  set_name: string | null;
  collector_number: string | null;
  rarity: string | null;
  eur: string | null;
};

/** What `searchCards` returns: the page of rows plus the total match count. */
export type CardSearchResultSet = {
  rows: CardSearchRow[];
  total: number;
};

/**
 * Searches cards (single-table, ADR-0032): one grid-ready row per matching card
 * with its displayed print's image ({@link buildPrintOrder}), plus the total
 * match count for pagination.
 *
 * Sort defaults to relevance when a query is present, otherwise released (newest-first); see
 * {@link resolveSort}.
 *
 * One statement, in three steps: the cards that match (`matched`), the page of them in order
 * (`page`), then the displayed print of those few. The total is counted on `matched`, so the
 * filter is evaluated once for the page and the count.
 *
 * With a filter, `matched` is `MATERIALIZED`: computed first, from the filter's own index, then
 * sorted. Left free, Postgres walks the sort index and tests the filter on each card until it has
 * a page. It bets the matches are spread evenly along the order, which an edition is not: for a
 * 1995 set it read all 34,000 cards, newest first, to find twenty (11 s on a cold production
 * database). With no filter there is nothing to find: the CTE is inlined, the sort index gives the
 * page directly, and the total is the catalog's, stored by the sync (`card_catalog_totals`).
 */
export async function searchCards(params: CardSearchQuery): Promise<CardSearchResultSet> {
  const where = buildSearchWhere(params);
  const sort = resolveSort(params.sort, params.query !== undefined);
  const orderBy = buildOrderBy(sort);
  const printOrder = buildPrintOrder(params);
  const offset = (params.page - 1) * params.limit;
  const unfiltered = where === Prisma.empty;
  const fence = unfiltered ? Prisma.sql`NOT MATERIALIZED` : Prisma.sql`MATERIALIZED`;
  // With no filter the total is the whole catalog: the sync counts it once and stores it.
  const total = unfiltered
    ? Prisma.sql`SELECT card_count FROM card_catalog_totals`
    : Prisma.sql`SELECT COUNT(*) FROM matched`;
  // `query` is defined whenever the sort is `relevance` (guaranteed by `resolveSort`).
  const relevance =
    sort === CardSortSchema.enum.relevance
      ? Prisma.sql`, ts_rank(${ftsExpression()}, plainto_tsquery('english', ${params.query})) AS relevance`
      : Prisma.empty;

  const pageRows = await prisma.$queryRaw<(CardSearchRow & { total: bigint | number })[]>`
      WITH matched AS ${fence} (
        SELECT c.oracle_id, c.name, c.mana_cost, c.type_line, c.colors, c.cmc,
          c.first_released_at${relevance}
        FROM cards c
        ${where}
      ), page AS (
        SELECT * FROM matched c ORDER BY ${orderBy} LIMIT ${params.limit} OFFSET ${offset}
      )
      SELECT
        c.oracle_id, c.name, c.mana_cost, c.type_line, c.colors, c.cmc,
        recent.image_uris -> 'front' ->> 'normal' AS image_url,
        recent.id AS print_id,
        recent.set_code, recent.set_name, recent.collector_number, recent.rarity,
        recent.prices ->> 'eur' AS eur,
        (${total}) AS total
      FROM page c
      LEFT JOIN LATERAL (
        SELECT p.id, p.set_code, p.set_name, p.collector_number, p.rarity, p.image_uris, p.prices
        FROM card_prints p
        WHERE p.oracle_id = c.oracle_id
        ORDER BY ${printOrder}
        LIMIT 1
      ) recent ON true
      ORDER BY ${orderBy}
    `;

  const [first] = pageRows;
  if (first) {
    const rows = pageRows.map(({ total: _total, ...row }) => row);
    return { rows, total: Number(first.total) };
  }
  // No row carries the total. On the first page nothing matches; past it, the page is beyond the
  // last one and the matches still have to be counted.
  if (offset === 0) return { rows: [], total: 0 };
  const [{ count }] = await prisma.$queryRaw<[{ count: bigint | number }]>`
    WITH matched AS (SELECT 1 FROM cards c ${where}) SELECT (${total}) AS count
  `;
  return { rows: [], total: Number(count) };
}
