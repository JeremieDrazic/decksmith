import { useId } from 'react';
import { useTranslation } from 'react-i18next';

import type { Color, Rarity } from '@decksmith/schema/primitives/enums';
import { Text } from '@decksmith/web-ui';

import { CardColorToggles } from './CardColorToggles';
import { CardRarityPicker } from './CardRarityPicker';

/**
 * The full filter panel for the browse page (the "Filters" drawer body), mirroring the
 * reviewed reference (`BrowserFilterControls`): the colour toggles and the rarity picker
 * stacked, each under a visible label, with help text for the multi-select colours. The
 * two groups are also used on their own on wide viewports — the colours in a popover,
 * the rarity inline — so they live in {@link CardColorToggles} and {@link CardRarityPicker};
 * this panel only composes them. Advanced criteria, mana value and finish are a later slice.
 *
 * Purely presentational; the caller owns the URL and resets page to 1 on change.
 *
 * @param colors - Selected colours.
 * @param rarity - Selected rarity, or '' for all.
 * @param onColorsChange - Called with the next colour selection.
 * @param onRarityChange - Called with the next rarity ('' clears it).
 * @param wide - The seeded viewport shape (from the route), not a local media query, so
 *   the rarity control never flashes the mobile shape on a desktop reload.
 */
export function CardFilterControls({
  colors,
  rarity,
  onColorsChange,
  onRarityChange,
  wide,
}: {
  colors: Color[];
  rarity: Rarity | '';
  onColorsChange: (colors: Color[]) => void;
  onRarityChange: (rarity: Rarity | '') => void;
  wide: boolean;
}) {
  const { t } = useTranslation('common');
  // Associate the visible "Rarity" heading with the Select so its accessible name is
  // "Rarity, <value>" without an sr-only duplicate of the heading.
  const rarityLabelId = useId();

  return (
    <div className="grid gap-5">
      <div>
        <Text as="p" size="sm" weight="medium" className="mb-2">
          {t('cardBrowser.colorsLabel')}
        </Text>
        <CardColorToggles colors={colors} onColorsChange={onColorsChange} />
        <Text as="p" size="xs" tone="muted" className="mt-1 leading-snug">
          {t('cardBrowser.colorsHelp')}
        </Text>
      </div>
      <div>
        <Text as="p" id={rarityLabelId} size="sm" weight="medium" className="mb-2">
          {t('cardBrowser.rarity')}
        </Text>
        <CardRarityPicker
          rarity={rarity}
          onRarityChange={onRarityChange}
          wide={wide}
          labelId={rarityLabelId}
        />
      </div>
    </div>
  );
}
