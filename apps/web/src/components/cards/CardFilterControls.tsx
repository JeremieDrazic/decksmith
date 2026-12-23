import { useId } from 'react';
import { useTranslation } from 'react-i18next';

import { Text } from '@decksmith/web-ui';

import type { CardFilters } from './card-filters.types';
import { CardColorToggles } from './CardColorToggles';
import { CardFormatPicker } from './CardFormatPicker';
import { CardManaValueFilter } from './CardManaValueFilter';
import { CardRarityPicker } from './CardRarityPicker';

/**
 * The full filter panel for the browse page (the "Filters" drawer body), mirroring the
 * reviewed reference (`BrowserFilterControls`): the colour toggles and the rarity picker
 * stacked, each under a visible label, with help text for the multi-select colours. The
 * two groups are also used on their own on wide viewports — the colours in a popover,
 * the rarity inline — so they live in {@link CardColorToggles} and {@link CardRarityPicker};
 * this panel only composes them, plus the mana-value and format filters. Finish and the
 * other advanced criteria are a later slice.
 *
 * Purely presentational; the caller owns the URL and resets page to 1 on change.
 *
 * @param filters - The active filter state (colours, rarity, …).
 * @param onFiltersChange - Called with the next filter state.
 * @param wide - The seeded viewport shape (from the route), not a local media query, so
 *   the rarity control never flashes the mobile shape on a desktop reload.
 */
export function CardFilterControls({
  filters,
  onFiltersChange,
  wide,
}: {
  filters: CardFilters;
  onFiltersChange: (filters: CardFilters) => void;
  wide: boolean;
}) {
  const { t } = useTranslation('common');
  const { colors, rarity } = filters;
  // Associate each visible heading with its Select so the accessible name is "<label>,
  // <value>" without an sr-only duplicate of the heading.
  const rarityLabelId = useId();
  const formatLabelId = useId();

  return (
    <div className="grid gap-5">
      <div>
        <Text as="p" size="sm" weight="medium" className="mb-2">
          {t('cardBrowser.colorsLabel')}
        </Text>
        <CardColorToggles
          colors={colors}
          onColorsChange={(next) => onFiltersChange({ ...filters, colors: next })}
        />
        <Text as="p" size="xs" tone="muted" className="mt-1 leading-snug">
          {t('cardBrowser.colorsHelp')}
        </Text>
      </div>
      <CardManaValueFilter
        cmcMin={filters.cmcMin}
        cmcMax={filters.cmcMax}
        onChange={(range) =>
          onFiltersChange({ ...filters, cmcMin: range.cmcMin, cmcMax: range.cmcMax })
        }
        wide={wide}
      />
      <div>
        <Text as="p" id={rarityLabelId} size="sm" weight="medium" className="mb-2">
          {t('cardBrowser.rarity')}
        </Text>
        <CardRarityPicker
          rarity={rarity}
          onRarityChange={(next) => onFiltersChange({ ...filters, rarity: next })}
          wide={wide}
          labelId={rarityLabelId}
        />
      </div>
      <div>
        <Text as="p" id={formatLabelId} size="sm" weight="medium" className="mb-2">
          {t('cardBrowser.format')}
        </Text>
        <CardFormatPicker
          format={filters.format}
          onFormatChange={(next) => onFiltersChange({ ...filters, format: next })}
          wide={wide}
          labelId={formatLabelId}
        />
      </div>
    </div>
  );
}
