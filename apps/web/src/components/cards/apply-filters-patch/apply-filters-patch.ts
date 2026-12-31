import type { CardFilters } from '../card-filters.types';
import { filtersToSearchPatch } from '../filters-to-search-patch/filters-to-search-patch';
import { searchToFilters } from '../search-to-filters/search-to-filters';

/**
 * The URL search params after a filter change: the patch merged into the filters the previous URL
 * held, written back in canonical form, on page 1 (any criterion change returns to the first page).
 *
 * The route calls it inside `navigate`'s updater, so the next URL derives from the previous one and
 * never from a filter state captured in a render: two quick changes cannot overwrite each other,
 * and the handler that calls it keeps its identity.
 *
 * @param search - The previous search params.
 * @param patch - The filter fields that changed; a field set to `undefined` is cleared.
 * @returns The next search params; the non-filter params (query, sort) are kept.
 */
export function applyFiltersPatch<Search extends Partial<CardFilters>>(
  search: Search,
  patch: Partial<CardFilters>
) {
  return {
    ...search,
    ...filtersToSearchPatch({ ...searchToFilters(search), ...patch }),
    page: 1,
  };
}
