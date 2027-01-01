import type { Color, Rarity } from '@decksmith/schema/primitives/enums';

import type { CardsSearch } from '../cards-search.types';
import { CardQuickFilters } from '../CardQuickFilters';
import { searchToFilters } from '../search-to-filters/search-to-filters';

import { cardsRoute } from './cards-route';
import { useCardFilterActions } from './use-card-filter-actions/use-card-filter-actions';

/**
 * The two filters the search bar shows, out of the URL. Selected alone, they keep their identity
 * while any other filter changes, so the quick filters render only for a colour or a rarity.
 */
function selectQuickFilters(search: CardsSearch): { colors: Color[]; rarities: Rarity[] } {
  const { colors, rarities } = searchToFilters(search);
  return { colors, rarities };
}

/**
 * The quick filters of the `/cards` search bar, connected: it reads the colours and the rarities
 * in the URL and renders {@link CardQuickFilters}. It fills the bar's `quickFilters` slot, so the
 * bar itself receives no filter (coding-rules.md § Connected components).
 */
export function ConnectedCardQuickFilters() {
  const { colors, rarities } = cardsRoute.useSearch({ select: selectQuickFilters });
  const { setFilters } = useCardFilterActions();
  return <CardQuickFilters colors={colors} rarities={rarities} onFiltersChange={setFilters} />;
}
