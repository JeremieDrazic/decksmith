import { memo } from 'react';
import { useTranslation } from 'react-i18next';

import { SheetStack, SheetStackRoot } from '@decksmith/web-ui';

import type { CardSet } from '@decksmith/schema/card/sets';

import type { CardFilterCriterion } from './card-filter-criterion.types';
import type { CardFilters } from './card-filters.types';
import { CardFilterControl } from './CardFilterControl';

/** The panel's criteria, in display order. */
const CRITERIA: CardFilterCriterion[] = [
  'color',
  'identity',
  'mana',
  'rarity',
  'format',
  'edition',
  'finish',
  'cardType',
  'oracle',
  'keyword',
];

/**
 * The full filter panel for the browse page (the "Filters" drawer body), mirroring the
 * reviewed reference (`BrowserFilterControls`): the colour toggles and the rarity picker
 * stacked, each under a visible label, with help text for the multi-select colours. The
 * two groups are also used on their own on wide viewports — the colours in a popover,
 * the rarity inline — so they live in {@link CardColorToggles} and {@link CardRarityPicker};
 * this panel only composes them, plus the colour-identity, mana-value, format,
 * set/edition, finish, card-type, oracle-text and keyword filters. The remaining advanced
 * criteria (power/toughness/loyalty stats, price) are later slices.
 *
 * Purely presentational; the caller owns the URL and resets page to 1 on change.
 *
 * @param filters - The active filter state (colours, rarity, …).
 * @param onFiltersChange - Called with the fields that changed (a patch), never the whole state.
 * @param sets - The set list for the edition picker (server data the route fetches).
 * @param keywords - The keyword vocabulary for the keyword picker (server data the route fetches).
 * @param wide - The seeded viewport shape (from the route), not a local media query, so
 *   the rarity control never flashes the mobile shape on a desktop reload.
 */
export const CardFilterControls = memo(function CardFilterControls({
  filters,
  onFiltersChange,
  sets,
  keywords,
  wide,
}: {
  filters: CardFilters;
  onFiltersChange: (patch: Partial<CardFilters>) => void;
  sets: CardSet[];
  keywords: string[];
  wide: boolean;
}) {
  const { t } = useTranslation('common');
  const controls = (
    <div className="grid gap-5">
      {CRITERIA.map((criterion) => (
        <CardFilterControl
          key={criterion}
          criterion={criterion}
          filters={filters}
          onFiltersChange={onFiltersChange}
          sets={sets}
          keywords={keywords}
          wide={wide}
        />
      ))}
    </div>
  );

  // On mobile, a selector too large for an inline toggle group (format, …) opens a sub-page that
  // replaces the sheet's content rather than stacking a popover over it (#208); the SheetStack owns
  // that navigation. On wide viewports the controls render as-is, with their popovers.
  return wide ? (
    controls
  ) : (
    <SheetStack rootTitle={t('cardBrowser.filters')}>
      <SheetStackRoot>{controls}</SheetStackRoot>
    </SheetStack>
  );
});
