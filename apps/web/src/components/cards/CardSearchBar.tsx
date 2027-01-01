import { memo, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { InputGroup } from '@decksmith/web-ui';

import { CardSearchField } from './CardSearchField';

/**
 * The browse field: text search, responsive filter access and active-filter chips in
 * one `InputGroup`, mirroring the reviewed reference (`BrowserSearchField`) for the
 * in-scope subset. On wide viewports the colours live in a popover and the rarity in an
 * inline picker, with a "Filters" drawer for the rest; on narrow viewports a single
 * "Filters" button opens the drawer.
 *
 * A shell: it owns the search field and the layout, and every part that shows a filter is a
 * slot. It receives no filter, so a filter change does not render it; the route fills the slots
 * with connected components that read the URL themselves (coding-rules.md § Connected
 * components), and a story fills them with the presentational ones.
 *
 * @param query - The committed search query.
 * @param onSearch - Commits a new query.
 * @param quickFilters - The colours and rarity controls shown in the bar on wide viewports
 *   (`CardQuickFilters`).
 * @param filterPanel - The Filters button and its drawer (`CardFilterDrawer`).
 * @param chips - The active-filter chips (`ActiveFilterChips`).
 * @param wide - The seeded viewport shape (from the route), not a local media query, so
 *   the bar never flashes the mobile shape on a desktop reload.
 */
export const CardSearchBar = memo(function CardSearchBar({
  query,
  onSearch,
  quickFilters,
  filterPanel,
  chips,
  wide,
}: {
  query: string;
  onSearch: (query: string) => void;
  quickFilters: ReactNode;
  filterPanel: ReactNode;
  chips: ReactNode;
  wide: boolean;
}) {
  const { t } = useTranslation('common');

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
            <div className="hidden items-center gap-2 @min-[43rem]/search:flex">{quickFilters}</div>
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
