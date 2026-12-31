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
 * The route passes it as the `select` of `useSearch`: with the router's structural sharing the
 * filter state keeps its identity until a filter changes, so a page, sort or query change does
 * not render the filter composers.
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
