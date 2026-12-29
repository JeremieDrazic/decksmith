import { Palette } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Button,
  InputGroup,
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from '@decksmith/web-ui';

import type { CardSet } from '@decksmith/schema/card/sets';

import { ActiveFilterChips } from './ActiveFilterChips';
import type { CardFilters } from './card-filters.types';
import { CardColorToggles } from './CardColorToggles';
import { CardFilterDrawer } from './CardFilterDrawer';
import { CardRarityPicker } from './CardRarityPicker';
import { CardSearchField } from './CardSearchField';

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
 * @param onFiltersChange - Called with the next filter state.
 * @param onReset - Clears every filter.
 * @param onEmptied - Called when clearing the last active filter chip (or Reset) empties the
 *   chip group; the route moves focus to the results region so it never falls to the body.
 * @param resultCount - The number of results the current criteria produce.
 * @param sets - The set list for the edition picker (server data the route fetches).
 * @param keywords - The keyword vocabulary for the keyword picker (server data the route fetches).
 * @param wide - The seeded viewport shape (from the route), not a local media query, so
 *   the bar never flashes the mobile shape on a desktop reload.
 */
export function CardSearchBar({
  query,
  onSearch,
  filters,
  onFiltersChange,
  onReset,
  onEmptied,
  resultCount,
  sets,
  keywords,
  wide,
}: {
  query: string;
  onSearch: (query: string) => void;
  filters: CardFilters;
  onFiltersChange: (filters: CardFilters) => void;
  onReset: () => void;
  onEmptied: () => void;
  resultCount: number;
  sets: CardSet[];
  keywords: string[];
  wide: boolean;
}) {
  const { t } = useTranslation('common');
  const { colors, rarities } = filters;
  // Open/closed is local UI state: the drawer's own trigger and the filter chips both open it.
  const [filtersOpen, setFiltersOpen] = useState(false);

  const drawer = (
    <CardFilterDrawer
      filters={filters}
      onFiltersChange={onFiltersChange}
      onReset={onReset}
      resultCount={resultCount}
      sets={sets}
      keywords={keywords}
      wide={wide}
      open={filtersOpen}
      onOpenChange={setFiltersOpen}
    />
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
              <Popover>
                <PopoverTrigger
                  render={
                    <Button
                      variant="ghost"
                      startIcon={<Palette />}
                      size="sm"
                      // Selected-colour count in the accessible name, so AT announces
                      // "Colours, 2 selected" without relying on the chips elsewhere.
                      aria-label={
                        colors.length > 0
                          ? t('cardBrowser.colorsWithCount', { count: colors.length })
                          : t('cardBrowser.colorsLabel')
                      }
                    />
                  }
                >
                  <span className="hidden sm:inline">{t('cardBrowser.colorsLabel')}</span>
                </PopoverTrigger>
                <PopoverContent align="start" className="w-auto max-w-[calc(100vw-1rem)] p-3">
                  <PopoverTitle>{t('cardBrowser.colorsLabel')}</PopoverTitle>
                  <CardColorToggles
                    colors={colors}
                    onColorsChange={(next) => onFiltersChange({ ...filters, colors: next })}
                    className="min-w-0"
                  />
                </PopoverContent>
              </Popover>
              <CardRarityPicker
                rarities={rarities}
                onRaritiesChange={(next) => onFiltersChange({ ...filters, rarities: next })}
                wide={wide}
                className="w-44"
              />
            </div>
            {drawer}
          </div>
        ) : (
          <div className="shrink-0">{drawer}</div>
        )}

        {wide ? (
          <ActiveFilterChips
            filters={filters}
            onFiltersChange={onFiltersChange}
            onReset={onReset}
            onEmptied={onEmptied}
            onOpenFilters={() => setFiltersOpen(true)}
          />
        ) : null}
      </InputGroup>
    </div>
  );
}
