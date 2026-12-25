import { prisma } from '@decksmith/db';

// The distinct vocabularies that populate the `/cards` filter selects — the set/edition list and
// the keyword list. Both are small, full-table aggregates read once and filtered client-side, so
// they live beside the search service but apart from it (keeping card-service.ts focused on the
// search query itself).

/**
 * One MTG set cards have been printed in — the value {@link listCardSets} returns.
 */
export type CardSetRecord = { code: string; name: string };

/** A grouped set before its display name and order are resolved. */
type SetGroup = { code: string; name: string | null; releasedAt: Date | null };

/**
 * Orders sets newest-first by most recent release, undated sets last, ties broken
 * by code — a stable, deterministic order for the filter list. Done in JS (the list
 * is a few hundred rows) rather than in the grouped query, whose aggregate `orderBy`
 * cannot express "nulls last" portably.
 */
function compareSetsNewestFirst(a: SetGroup, b: SetGroup): number {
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
 * Lists the distinct sets cards have been printed in, newest-first, for the
 * set/edition browse filter.
 *
 * Grouped by set code (the value the `?sets=` filter sends); the display name is
 * the set's recorded name, falling back to the uppercased code when the sync has
 * not stored one, so every entry has a label.
 *
 * @returns The distinct sets, newest release first (undated last)
 */
export async function listCardSets(): Promise<CardSetRecord[]> {
  const groups = await prisma.cardPrint.groupBy({
    by: ['setCode'],
    _max: { setName: true, releasedAt: true },
  });

  return groups
    .map((group): SetGroup => ({
      code: group.setCode,
      name: group._max.setName,
      releasedAt: group._max.releasedAt,
    }))
    .sort(compareSetsNewestFirst)
    .map(({ code, name }) => ({ code, name: name ?? code.toUpperCase() }));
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
