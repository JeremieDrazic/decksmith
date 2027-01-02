import { prisma } from '@decksmith/db';

import { toSymbolVersion } from './to-symbol-version.js';

// The distinct vocabularies that populate the `/cards` filter selects — the set/edition list and
// the keyword list. Both are aggregates over every print and every card, so they are not computed
// here: the worker stores their result in two materialized views at the end of a sync (ADR-0032,
// `refreshCardVocabularies` in `@decksmith/db`), and a request reads a few hundred rows. They live
// beside the search service but apart from it (keeping card-service.ts focused on the search query
// itself).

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

/**
 * A row of `card_print_sets`: one edition that has prints. `set_name` and `released_at` come from
 * its prints; the rest is what the `sets` reference table says, `null` when it lacks the edition.
 */
type PrintSetRow = {
  set_code: string;
  set_name: string | null;
  released_at: Date | null;
  reference_name: string | null;
  set_type: string | null;
  parent_set_code: string | null;
  reference_released_at: Date | null;
  icon_source_uri: string | null;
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
function blankToNull(value: string | null): string | null {
  return value === null || value === '' ? null : value;
}

/**
 * Lists the distinct sets cards have been printed in, newest-first, for the set/edition browse
 * filter, with what the `sets` table knows about each: name, type, parent set, release date and
 * the version of its symbol (ADR-0036).
 *
 * The list is the sets that have prints (`card_print_sets`: the prints grouped by `set_code`, the
 * value the `?sets=` filter sends), so the filter never offers an empty edition; the `sets` table
 * only adds details. There is no foreign key between the two (ADR-0036), so a print's set the sets
 * sync has not recorded yet still appears, named from its prints (or its uppercased code) with
 * `null` details. The release date is the set's own when recorded (a promo set's prints can be
 * dated later than the set), else its latest print's.
 *
 * `card_print_sets` is precomputed, set details included: one query, about thirty pages read. The
 * `sets` table itself is not read here (it carries the symbols' path data, 2.7 MB). The list is as
 * of the last `refreshCardVocabularies`, which the worker runs after it writes sets, and again
 * after it writes cards and prints.
 *
 * @returns The distinct sets, newest release first (undated last)
 */
export async function listCardSets(): Promise<CardSetRecord[]> {
  const rows = await prisma.$queryRaw<PrintSetRow[]>`
    SELECT set_code, set_name, released_at,
      reference_name, set_type, parent_set_code, reference_released_at, icon_source_uri
    FROM card_print_sets
  `;

  return rows
    .map((row): CardSetRecord => ({
      code: row.set_code,
      name:
        blankToNull(row.reference_name) ?? blankToNull(row.set_name) ?? row.set_code.toUpperCase(),
      setType: blankToNull(row.set_type),
      parentCode: blankToNull(row.parent_set_code),
      releasedAt: row.reference_released_at ?? row.released_at,
      symbolVersion: toSymbolVersion(row.icon_source_uri),
    }))
    .sort(compareSetsNewestFirst);
}

/** A keyword row as selected from `card_keyword_counts`. */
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
 * `card_keyword_counts` holds each value of the `cards.keywords` arrays with the number of cards
 * that carry it (trimmed, blanks dropped, whitespace variants merged). A value is kept only when it
 * is on at least {@link MIN_CARDS_FOR_KEYWORD} cards, so the vocabulary stays data-driven (no
 * hand-kept catalog to drift) while shedding Scryfall's long tail of card-specific flavour
 * "keywords". The values are the raw English Scryfall keywords — the `/cards` keyword filter sends
 * them back verbatim, so case is preserved (localisation is the separate epic).
 *
 * Scryfall keywords are title-case, so the order is alphabetical in practice. The counts are
 * precomputed: the list is as of the last `refreshCardVocabularies`, which the worker runs at the
 * end of each sync.
 *
 * @returns Every keyword on at least {@link MIN_CARDS_FOR_KEYWORD} cards, A→Z.
 */
export async function listCardKeywords(): Promise<string[]> {
  const rows = await prisma.$queryRaw<KeywordRow[]>`
    SELECT keyword
    FROM card_keyword_counts
    WHERE card_count >= ${MIN_CARDS_FOR_KEYWORD}
    ORDER BY keyword
  `;

  return rows.map((row) => row.keyword);
}
