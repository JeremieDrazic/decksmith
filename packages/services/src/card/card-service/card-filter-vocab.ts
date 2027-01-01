import { createHash } from 'node:crypto';

import { prisma } from '@decksmith/db';

// The distinct vocabularies that populate the `/cards` filter selects — the set/edition list and
// the keyword list. Both are small, full-table aggregates read once and filtered client-side, so
// they live beside the search service but apart from it (keeping card-service.ts focused on the
// search query itself).

/**
 * One MTG set cards have been printed in — the value {@link listCardSets} returns. Everything but
 * `code` and `name` comes from the `sets` reference table (ADR-0036) and is `null` for a set the
 * sets sync has not recorded yet.
 */
export type CardSetRecord = {
  code: string;
  name: string;
  setType: string | null;
  parentCode: string | null;
  releasedAt: Date | null;
  symbolVersion: string | null;
};

/** A set before its order is resolved. */
type SetSortKey = { code: string; releasedAt: Date | null };

/**
 * Orders sets newest-first by release, undated sets last, ties broken by code — a stable,
 * deterministic order for the filter list. Done in JS (the list is a few hundred rows) rather than
 * in a query, whose `orderBy` cannot express "nulls last" portably.
 */
function compareSetsNewestFirst(a: SetSortKey, b: SetSortKey): number {
  const aTime = a.releasedAt?.getTime();
  const bTime = b.releasedAt?.getTime();
  if (aTime !== bTime) {
    if (aTime === undefined) return 1;
    if (bTime === undefined) return -1;
    return bTime - aTime;
  }
  // Plain ASCII comparison, not localeCompare: set codes are lowercase ASCII, so a
  // locale-independent order is fully deterministic across environments.
  if (a.code === b.code) return 0;
  return a.code < b.code ? -1 : 1;
}

/**
 * `null` for an absent or empty string. An empty value from either source then falls through to
 * the next one, so one blank column never makes the response schema (non-empty strings) reject
 * the whole list.
 */
function blankToNull(value: string | null | undefined): string | null {
  return value === undefined || value === null || value === '' ? null : value;
}

/** Length of a symbol version: enough hex digits of the digest to tell two symbols apart. */
const SYMBOL_VERSION_LENGTH = 12;

/**
 * The version of a set's stored symbol, or `null` when it has none. The sets sync records
 * `icon_source_uri` (Scryfall's own versioned address of the icon) only with a symbol it could
 * parse, and fetches a symbol again only when that address changes: the address therefore says
 * both whether there is a symbol and which one. It is hashed so the contract carries a short opaque
 * token and not a provider's URL.
 */
function toSymbolVersion(iconSourceUri: string | null | undefined): string | null {
  const uri = blankToNull(iconSourceUri);
  if (uri === null) return null;
  return createHash('sha256').update(uri).digest('hex').slice(0, SYMBOL_VERSION_LENGTH);
}

/**
 * Lists the distinct sets cards have been printed in, newest-first, for the set/edition browse
 * filter, with what the `sets` table knows about each: name, type, parent set, release date and
 * the version of its symbol (ADR-0036).
 *
 * The list is the sets that have prints (grouped by `card_prints.set_code`, the value the
 * `?sets=` filter sends), so the filter never offers an empty edition; the `sets` table only adds
 * details. There is no foreign key between the two (ADR-0036), so a print's set the sets sync has
 * not recorded yet still appears, named from its prints (or its uppercased code) with `null`
 * details. The release date is the set's own when recorded (a promo set's prints can be dated
 * later than the set), else its latest print's. Two queries merged in JS, not a join: both lists
 * are a few hundred rows.
 *
 * @returns The distinct sets, newest release first (undated last)
 */
export async function listCardSets(): Promise<CardSetRecord[]> {
  const groups = await prisma.cardPrint.groupBy({
    by: ['setCode'],
    _max: { setName: true, releasedAt: true },
  });
  // The symbols themselves are not read: 1.8 MB of path data that the list does not send.
  const known = await prisma.mtgSet.findMany({
    where: { code: { in: groups.map((group) => group.setCode) } },
    select: {
      code: true,
      name: true,
      setType: true,
      parentSetCode: true,
      releasedAt: true,
      iconSourceUri: true,
    },
  });
  const byCode = new Map(known.map((set) => [set.code, set]));

  return groups
    .map((group): CardSetRecord => {
      const set = byCode.get(group.setCode);
      return {
        code: group.setCode,
        name:
          blankToNull(set?.name) ?? blankToNull(group._max.setName) ?? group.setCode.toUpperCase(),
        setType: blankToNull(set?.setType),
        parentCode: blankToNull(set?.parentSetCode),
        releasedAt: set?.releasedAt ?? group._max.releasedAt,
        symbolVersion: toSymbolVersion(set?.iconSourceUri),
      };
    })
    .sort(compareSetsNewestFirst);
}

/** A keyword row as selected from the DB — one unnested keyword value. */
type KeywordRow = { keyword: string };

/**
 * The minimum number of cards a keyword must appear on to enter the browse vocabulary.
 *
 * Scryfall's per-card `keywords` field is very liberal: besides the real evergreen/deciduous
 * abilities it tags hundreds of one-off "keywords" that are really card-specific flavour from
 * Un-sets and Universes Beyond ("Allons-y!", "Beam me up", "Omnislash", "Dinobots"…). Measured
 * against the synced data, that noise lives almost entirely on one to four cards, while real
 * mechanics appear on many more — even brand-new set keywords launch well above this floor. Five
 * cleanly separates the two **and** doubles as a usefulness rule: a filter row for a keyword on a
 * handful of cards is not worth offering. A keyword below the floor is only dropped from the
 * suggestions; a URL that names it explicitly still filters (the picker keeps the unknown value).
 */
const MIN_CARDS_FOR_KEYWORD = 5;

/**
 * Lists the keyword abilities worth browsing by, alphabetically, for the keyword browse filter.
 *
 * Unnests the aggregated `cards.keywords` arrays and keeps a value only when it appears on at
 * least {@link MIN_CARDS_FOR_KEYWORD} cards, so the vocabulary stays data-driven (no hand-kept
 * catalog to drift) while shedding Scryfall's long tail of card-specific flavour "keywords". The
 * values are the raw English Scryfall keywords — the `/cards` keyword filter sends them back
 * verbatim, so case is preserved (localisation is the separate epic). `nullif(trim(keyword), '')`
 * drops any blank entry; grouping by the trimmed value merges whitespace variants.
 *
 * Ordered by the trimmed value: Scryfall keywords are title-case, so this is alphabetical in
 * practice.
 *
 * @returns Every keyword on at least {@link MIN_CARDS_FOR_KEYWORD} cards, A→Z.
 */
export async function listCardKeywords(): Promise<string[]> {
  const rows = await prisma.$queryRaw<KeywordRow[]>`
    SELECT trim(keyword) AS keyword
    FROM cards, unnest(keywords) AS keyword
    WHERE nullif(trim(keyword), '') IS NOT NULL
    GROUP BY trim(keyword)
    HAVING count(*) >= ${MIN_CARDS_FOR_KEYWORD}
    ORDER BY trim(keyword)
  `;

  return rows.map((row) => row.keyword);
}
