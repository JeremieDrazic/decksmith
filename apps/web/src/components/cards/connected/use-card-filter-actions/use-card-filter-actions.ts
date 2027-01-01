import { useCallback } from 'react';

import { applyFiltersPatch } from '../../apply-filters-patch/apply-filters-patch';
import type { CardFilters } from '../../card-filters.types';
import { filtersToSearchPatch } from '../../filters-to-search-patch/filters-to-search-patch';
import { cardsRoute } from '../cards-route';

/** The UI's empty filter state — a Reset maps it through `filtersToSearchPatch`. */
const EMPTY_FILTERS: CardFilters = { colors: [], identity: [], rarities: [], sets: [] };

type CardFilterActions = {
  /** Merges the fields a control changed into the filters of the current URL, back on page 1. */
  setFilters: (patch: Partial<CardFilters>) => void;
  /** Clears every filter; the query and the sort stay. */
  resetFilters: () => void;
};

/**
 * The two ways a component changes the filters of `/cards`, written to the URL. Both derive the
 * next URL from the previous one inside `navigate`, never from a value captured in a render, so
 * they keep their identity and two quick changes cannot overwrite each other.
 *
 * Reset maps the empty filter state through the same patch as any change, so one function owns
 * the filter → URL mapping (no second list of params to keep in step).
 *
 * The two `useCallback` are kept by hand. They are also what makes the compiler take this hook: it
 * compiles a hook only when it finds a hook call in it, and does not count `cardsRoute.useNavigate()`
 * as one (an object in camelCase). Without them both functions are new on every render and every
 * filter control renders on every change (coding-rules.md § Re-renders, rule 3).
 *
 * @returns Stable `setFilters` and `resetFilters`.
 */
export function useCardFilterActions(): CardFilterActions {
  const navigate = cardsRoute.useNavigate();
  const setFilters = useCallback(
    (patch: Partial<CardFilters>): void => {
      void navigate({ search: (prev) => applyFiltersPatch(prev, patch) });
    },
    [navigate]
  );
  const resetFilters = useCallback((): void => {
    void navigate({
      search: (prev) => ({ ...prev, ...filtersToSearchPatch(EMPTY_FILTERS), page: 1 }),
    });
  }, [navigate]);
  return { setFilters, resetFilters };
}
