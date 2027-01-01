import { memo, useMemo, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { InputGroup } from '@decksmith/web-ui';

import type { CardSet } from '@decksmith/schema/card/sets';

import type { CardFilters } from './card-filters.types';
import { CardColorsPopover } from './CardColorsPopover';
import { CardFilterControls } from './CardFilterControls';
import { CardFilterDrawer } from './CardFilterDrawer';
import { CardFilterFooter } from './CardFilterFooter';
import { CardFilterResultStatus } from './CardFilterResultStatus';
import { CardFiltersTrigger } from './CardFiltersTrigger';
import { CardRarityPicker } from './CardRarityPicker';
import { CardSearchField } from './CardSearchField';
import { countActiveFilters } from './count-active-filters/count-active-filters';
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
 * @param onReset - Clears every filter.
 * @param chips - The active-filter chips, as a slot. The route fills it with the connected chips,
 *   which read the filters themselves (coding-rules.md § Connected components).
 * @param resultCount - The number of results the current criteria produce.
 * @param sets - The set list for the edition picker (server data the route fetches).
 * @param keywords - The keyword vocabulary for the keyword picker (server data the route fetches).
 * @param wide - The seeded viewport shape (from the route), not a local media query, so
 *   the bar never flashes the mobile shape on a desktop reload.
 */
export const CardSearchBar = memo(function CardSearchBar({
  query,
  onSearch,
  filters,
  onFiltersChange,
  onReset,
  chips,
  resultCount,
  sets,
  keywords,
  wide,
}: {
  query: string;
  onSearch: (query: string) => void;
  filters: CardFilters;
  onFiltersChange: (patch: Partial<CardFilters>) => void;
  onReset: () => void;
  chips: ReactNode;
  resultCount: number;
  sets: CardSet[];
  keywords: string[];
  wide: boolean;
}) {
  const { t } = useTranslation('common');
  const { colors, rarities } = filters;
  const change = useMemo(() => filterChangeHandlers(onFiltersChange), [onFiltersChange]);

  const activeCount = countActiveFilters(filters);

  const drawer = (
    <CardFilterDrawer
      trigger={<CardFiltersTrigger activeCount={activeCount} wide={wide} />}
      status={<CardFilterResultStatus resultCount={resultCount} />}
      footer={
        <CardFilterFooter activeCount={activeCount} resultCount={resultCount} onReset={onReset} />
      }
      wide={wide}
    >
      <CardFilterControls
        filters={filters}
        onFiltersChange={onFiltersChange}
        sets={sets}
        keywords={keywords}
        wide={wide}
      />
    </CardFilterDrawer>
  );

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
            {drawer}
          </div>
        ) : (
          <div className="shrink-0">{drawer}</div>
        )}

        {chips}
      </InputGroup>
    </div>
  );
});
