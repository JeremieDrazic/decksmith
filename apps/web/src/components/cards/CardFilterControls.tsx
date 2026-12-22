import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import {
  ColorSchema,
  RaritySchema,
  type Color,
  type Rarity,
} from '@decksmith/schema/primitives/enums';
import {
  ManaSymbol,
  RarityBadge,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Text,
  ToggleGroup,
  ToggleGroupItem,
} from '@decksmith/web-ui';

/**
 * Colour and rarity filters for the browse page, mirroring the reviewed reference
 * (`BrowserFilterControls`) for the in-scope subset. Colours are multi-select (the
 * API's `colors` array matches *any* selected colour); rarity is single-select (a
 * `Select` on wide viewports, a toggle group with an explicit "all" on narrow ones),
 * matching the reference — advanced criteria, mana value and finish are a later slice.
 *
 * Purely presentational; the caller owns the URL and resets page to 1 on change.
 *
 * @param colors - Selected colours.
 * @param rarity - Selected rarity, or '' for all.
 * @param onColorsChange - Called with the next colour selection.
 * @param onRarityChange - Called with the next rarity ('' clears it).
 * @param colorsOnly - Render only the colour toggles (the desktop colours popover).
 * @param rarityOnly - Render only the rarity picker (the desktop inline control).
 * @param wide - The seeded viewport shape (from the route), not a local media query, so
 *   the control never flashes the mobile shape on a desktop reload.
 */
export function CardFilterControls({
  colors,
  rarity,
  onColorsChange,
  onRarityChange,
  wide,
  colorsOnly = false,
  rarityOnly = false,
}: {
  colors: Color[];
  rarity: Rarity | '';
  onColorsChange: (colors: Color[]) => void;
  onRarityChange: (rarity: Rarity | '') => void;
  wide: boolean;
  colorsOnly?: boolean;
  rarityOnly?: boolean;
}) {
  const { t } = useTranslation('common');
  // The full panel stacks the two groups with labels; the single-group modes are bare.
  const full = !colorsOnly && !rarityOnly;

  return (
    <div className={full ? 'grid gap-5' : colorsOnly ? 'min-w-0' : 'w-44'}>
      {rarityOnly ? null : (
        <div>
          {full ? (
            <Text as="p" size="sm" weight="medium" className="mb-2">
              {t('cardBrowser.colorsLabel')}
            </Text>
          ) : null}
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
          {full ? (
            <Text as="p" size="xs" tone="muted" className="mt-1 leading-snug">
              {t('cardBrowser.colorsHelp')}
            </Text>
          ) : null}
        </div>
      )}

      {colorsOnly ? null : (
        <div>
          {full ? (
            <Text as="p" size="sm" weight="medium" className="mb-2">
              {t('cardBrowser.rarity')}
            </Text>
          ) : null}
          {full && !wide ? (
            <ToggleGroup
              value={[rarity || 'all']}
              onValueChange={(values) => {
                const value = values.at(0);
                onRarityChange(value === 'all' || value === undefined ? '' : (value as Rarity));
              }}
              aria-label={t('cardBrowser.rarity')}
              variant="secondary"
              spacing={2}
              className="flex-wrap"
            >
              <ToggleGroupItem value="all" className="min-h-11">
                {t('cardBrowser.allRarities')}
              </ToggleGroupItem>
              {RaritySchema.options.map((option) => (
                <ToggleGroupItem key={option} value={option} className="min-h-11 gap-1.5">
                  <RarityBadge rarity={option} size="sm" aria-hidden="true" />
                  {t(`cardBrowser.rarities.${option}`)}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          ) : (
            <Select
              value={rarity}
              onValueChange={(value) => onRarityChange((value as Rarity | null) ?? '')}
            >
              <SelectTrigger aria-label={t('cardBrowser.rarity')} controlSize={wide ? 'sm' : 'lg'}>
                <SelectValue>
                  <span className="inline-flex items-center gap-2">
                    {rarity === '' ? null : (
                      <span aria-hidden="true">
                        <RarityBadge rarity={rarity} size="sm" className="size-2.5" />
                      </span>
                    )}
                    {rarity === ''
                      ? t('cardBrowser.allRarities')
                      : t(`cardBrowser.rarities.${rarity}`)}
                  </span>
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">{t('cardBrowser.allRarities')}</SelectItem>
                {RaritySchema.options.map((option) => (
                  <SelectItem key={option} value={option}>
                    <span className="inline-flex items-center gap-2">
                      <span aria-hidden="true">
                        <RarityBadge rarity={option} size="sm" className="size-2.5" />
                      </span>
                      {t(`cardBrowser.rarities.${option}`)}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      )}
    </div>
  );
}
