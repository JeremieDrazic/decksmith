import { memo, useMemo, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { InputGroup } from '@decksmith/web-ui';

import type { CardFilters } from './card-filters.types';
import { CardColorsPopover } from './CardColorsPopover';
import { CardRarityPicker } from './CardRarityPicker';
import { CardSearchField } from './CardSearchField';
import { filterChangeHandlers } from './filter-change-handlers/filter-change-handlers';

/**
 * The browse field: text search, responsive filter access and active-filter chips in
 * one `InputGroup`, mirroring the reviewed reference (`BrowserSearchField`) for the
 * in-scope subset. On wide viewports the colours live in a popover and the rarity in an
 * inline picker, with a "Filters" drawer for the rest; on narrow viewports a single
 * "Filters" button opens the drawer. Advanced criteria, mana value and recent-search
 * history are a later slice.
 *
 * Presentational: the caller owns the URL and resets page to 1 on any change.
 *
 * @param query - The committed search query.
 * @param onSearch - Commits a new query.
 * @param filters - The active filter state (colours, rarity, …).
 * @param onFiltersChange - Called with the fields that changed (a patch), never the whole state.
 * @param filterPanel - The Filters button and its drawer, as a slot. The route fills it with the
 *   connected drawer, whose parts read the filters and the result count themselves.
 * @param chips - The active-filter chips, as a slot, filled with the connected chips
 *   (coding-rules.md § Connected components).
 * @param wide - The seeded viewport shape (from the route), not a local media query, so
 *   the bar never flashes the mobile shape on a desktop reload.
 */
export const CardSearchBar = memo(function CardSearchBar({
  query,
  onSearch,
  filters,
  onFiltersChange,
  filterPanel,
  chips,
  wide,
}: {
  query: string;
  onSearch: (query: string) => void;
  filters: CardFilters;
  onFiltersChange: (patch: Partial<CardFilters>) => void;
  filterPanel: ReactNode;
  chips: ReactNode;
  wide: boolean;
}) {
  const { t } = useTranslation('common');
  const { colors, rarities } = filters;
  const change = useMemo(() => filterChangeHandlers(onFiltersChange), [onFiltersChange]);

  return (
    // `role="search"` landmark around the controls (field + filters), with a name
    // distinct from the input's own label so screen-reader users can jump to the search
    // region and still hear the field's purpose. An explicit role (not the native
    // `<search>` element) so the mapping resolves the same in axe, Testing Library and AT.
    <div role="search" aria-label={t('cardBrowser.searchLandmark')}>
      <InputGroup className="@container/search h-auto flex-wrap gap-1.5 rounded-surface p-1 md:p-1.5">
        <CardSearchField value={query} onSearch={onSearch} />

        {wide ? (
          <div className="flex shrink-0 items-center gap-2">
            <div className="hidden items-center gap-2 @min-[43rem]/search:flex">
              <CardColorsPopover colors={colors} onColorsChange={change.colors} />
              <CardRarityPicker
                rarities={rarities}
                onRaritiesChange={change.rarities}
                wide={wide}
                className="w-44"
              />
            </div>
            {filterPanel}
          </div>
        ) : (
          <div className="shrink-0">{filterPanel}</div>
        )}

        {chips}
      </InputGroup>
    </div>
  );
});
