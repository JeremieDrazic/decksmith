import { useCardKeywords, useCardSets } from '@decksmith/query';
import type { CardSet } from '@decksmith/schema/card/sets';

import { ActiveFilterChips } from '../ActiveFilterChips';
import { searchToFilters } from '../search-to-filters/search-to-filters';

import { cardsRoute } from './cards-route';
import { useCardFilterActions } from './use-card-filter-actions/use-card-filter-actions';

/** One empty list for the whole session: a `= []` default would be a new array on every render. */
const NO_SETS: CardSet[] = [];
const NO_KEYWORDS: string[] = [];

/**
 * The active-filter chips of `/cards`, connected: it reads the filters in the URL and the two
 * reference lists itself, and hands them to {@link ActiveFilterChips}, which stays presentational.
 *
 * It subscribes below the search bar instead of receiving the filters through it
 * (coding-rules.md § Connected components), and holds no markup and no rule of its own. The bar
 * stops rendering for a filter change once its other filter-reading parts are connected too.
 *
 * @param onEmptied - Called when the last chip is removed (the route moves focus to the results).
 * @param wide - The seeded viewport shape, from the route.
 */
export function ConnectedActiveFilterChips({
  onEmptied,
  wide,
}: {
  onEmptied: () => void;
  wide: boolean;
}) {
  const filters = cardsRoute.useSearch({ select: searchToFilters });
  const { setFilters, resetFilters } = useCardFilterActions();
  const { data: sets = NO_SETS } = useCardSets();
  const { data: keywords = NO_KEYWORDS } = useCardKeywords();

  return (
    <ActiveFilterChips
      filters={filters}
      onFiltersChange={setFilters}
      onReset={resetFilters}
      onEmptied={onEmptied}
      sets={sets}
      keywords={keywords}
      wide={wide}
    />
  );
}
