import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import {
  ColorSchema,
  RaritySchema,
  type Color,
  type Rarity,
} from '@decksmith/schema/primitives/enums';
import {
  Button,
  ManaSymbol,
  RarityBadge,
  Text,
  ToggleGroup,
  ToggleGroupItem,
} from '@decksmith/web-ui';

/**
 * Colour and rarity filters for the browse page, shared by the desktop filter bar
 * and the mobile filter sheet. Both are multi-select to match the API's CSV array
 * contract (`colors` / `rarities`): colour matches cards including *any* selected
 * colour; rarity matches cards printed at *any* selected rarity.
 *
 * Purely presentational — the caller owns the URL and resets page to 1 on change.
 *
 * @param colors - Selected colours.
 * @param rarities - Selected rarities.
 * @param onColorsChange - Called with the next colour selection.
 * @param onRaritiesChange - Called with the next rarity selection.
 * @param onReset - Clears every filter.
 */
export function CardFilters({
  colors,
  rarities,
  onColorsChange,
  onRaritiesChange,
  onReset,
}: {
  colors: Color[];
  rarities: Rarity[];
  onColorsChange: (colors: Color[]) => void;
  onRaritiesChange: (rarities: Rarity[]) => void;
  onReset: () => void;
}) {
  const { t } = useTranslation('common');
  const hasActive = colors.length > 0 || rarities.length > 0;

  return (
    <div className="grid gap-5">
      <div>
        <Text as="p" size="sm" weight="medium" className="mb-2">
          {t('cardBrowser.colorsLabel')}
        </Text>
        <ToggleGroup
          multiple
          value={colors}
          onValueChange={(next) => onColorsChange(next as Color[])}
          aria-label={t('cardBrowser.colorsLabel')}
          spacing={1}
          className="flex-wrap"
        >
          {ColorSchema.options.map((color) => (
            <ToggleGroupItem
              key={color}
              value={color}
              aria-label={t(`cardBrowser.colors.${color}`)}
              className="relative size-11 min-h-11 min-w-11 p-0 md:size-9 md:min-h-0 md:min-w-0"
            >
              <span aria-hidden="true" className="flex items-center justify-center">
                <ManaSymbol symbol={color} size="md" />
              </span>
              {colors.includes(color) ? (
                <span
                  aria-hidden="true"
                  className="absolute -right-0.5 -bottom-0.5 grid size-3.5 place-items-center rounded-full bg-accent text-on-accent"
                >
                  <Check className="size-2.5!" strokeWidth={3} />
                </span>
              ) : null}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <Text as="p" size="xs" tone="muted" className="mt-1 leading-snug">
          {t('cardBrowser.colorsHelp')}
        </Text>
      </div>

      <div>
        <Text as="p" size="sm" weight="medium" className="mb-2">
          {t('cardBrowser.rarity')}
        </Text>
        <ToggleGroup
          multiple
          value={rarities}
          onValueChange={(next) => onRaritiesChange(next as Rarity[])}
          aria-label={t('cardBrowser.rarity')}
          variant="secondary"
          spacing={2}
          className="flex-wrap"
        >
          {RaritySchema.options.map((rarity) => (
            <ToggleGroupItem key={rarity} value={rarity} className="min-h-11 gap-1.5 md:min-h-0">
              <RarityBadge rarity={rarity} size="sm" aria-hidden="true" />
              {t(`cardBrowser.rarities.${rarity}`)}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      {hasActive ? (
        <div>
          <Button variant="ghost" size="sm" onClick={onReset}>
            {t('cardBrowser.reset')}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
