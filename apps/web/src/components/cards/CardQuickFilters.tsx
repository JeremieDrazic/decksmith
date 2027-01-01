import { useMemo } from 'react';

import type { Color, Rarity } from '@decksmith/schema/primitives/enums';

import type { CardFilters } from './card-filters.types';
import { CardColorsPopover } from './CardColorsPopover';
import { CardRarityPicker } from './CardRarityPicker';
import { filterChangeHandlers } from './filter-change-handlers/filter-change-handlers';

/**
 * The two filters kept in the search bar on wide viewports, one click away: the colours in a
 * popover and the rarity in an inline picker. Every other criterion is in the Filters drawer.
 *
 * It takes the two values it shows, not the whole filter state, so a change of any other filter
 * does not render it.
 *
 * @param colors - The selected colours.
 * @param rarities - The selected rarities.
 * @param onFiltersChange - Called with the field that changed (a patch), never the whole state.
 */
export function CardQuickFilters({
  colors,
  rarities,
  onFiltersChange,
}: {
  colors: Color[];
  rarities: Rarity[];
  onFiltersChange: (patch: Partial<CardFilters>) => void;
}) {
  const change = useMemo(() => filterChangeHandlers(onFiltersChange), [onFiltersChange]);
  return (
    <>
      <CardColorsPopover colors={colors} onColorsChange={change.colors} />
      <CardRarityPicker
        rarities={rarities}
        onRaritiesChange={change.rarities}
        wide
        className="w-44"
      />
    </>
  );
}
