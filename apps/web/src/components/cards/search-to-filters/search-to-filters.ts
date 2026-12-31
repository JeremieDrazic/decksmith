import type { CardFilters } from '../card-filters.types';

/**
 * The one empty list of the always-rendered multiple choices. A new `[]` per call would give a
 * control with nothing selected a new value on every filter change, so it could never skip a render.
 */
const NONE: never[] = [];

/**
 * Builds the UI's filter state from the route's URL search params: the inverse of
 * `filtersToSearchPatch`. The always-rendered multiple choices (colours, identity, rarities,
 * editions) get the same empty array when absent; every other dimension stays absent.
 *
 * The route calls it inside a `useMemo` keyed on the search object, so the filter state keeps its
 * identity between two renders of the same URL and the filter composers can skip them.
 *
 * @param search - The validated search params (their non-filter fields are ignored).
 * @returns The complete filter state.
 */
export function searchToFilters(search: Partial<CardFilters>): CardFilters {
  return {
    colors: search.colors ?? NONE,
    identity: search.identity ?? NONE,
    rarities: search.rarities ?? NONE,
    cmcMin: search.cmcMin,
    cmcMax: search.cmcMax,
    formats: search.formats,
    sets: search.sets ?? NONE,
    finishes: search.finishes,
    cardType: search.cardType,
    oracle: search.oracle,
    keywords: search.keywords,
    keywordsOp: search.keywordsOp,
    cardTypeOp: search.cardTypeOp,
  };
}
