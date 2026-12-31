import type { CardFilters } from '../card-filters.types';

/**
 * Builds the UI's filter state from the route's URL search params: the inverse of
 * `filtersToSearchPatch`. The always-rendered multiple choices (colours, identity, rarities,
 * editions) get an empty array when absent; every other dimension stays absent.
 *
 * The route calls it inside a `useMemo` keyed on the search object, so the filter state keeps its
 * identity between two renders of the same URL and the filter composers can skip them.
 *
 * @param search - The validated search params (their non-filter fields are ignored).
 * @returns The complete filter state.
 */
export function searchToFilters(search: Partial<CardFilters>): CardFilters {
  return {
    colors: search.colors ?? [],
    identity: search.identity ?? [],
    rarities: search.rarities ?? [],
    cmcMin: search.cmcMin,
    cmcMax: search.cmcMax,
    formats: search.formats,
    sets: search.sets ?? [],
    finishes: search.finishes,
    cardType: search.cardType,
    oracle: search.oracle,
    keywords: search.keywords,
    keywordsOp: search.keywordsOp,
    cardTypeOp: search.cardTypeOp,
  };
}
