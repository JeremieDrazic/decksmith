import { useTranslation } from 'react-i18next';

import { RaritySchema, type Rarity } from '@decksmith/schema/primitives/enums';
import {
  RarityBadge,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  ToggleGroup,
  ToggleGroupItem,
} from '@decksmith/web-ui';

/**
 * Single-select rarity filter: a `Select` on wide viewports, a toggle group with an
 * explicit "all" option on narrow ones (where a wider touch target beats a dropdown).
 * Carries its own `aria-label`, so it stands alone in the desktop inline control; the
 * full filter panel ({@link CardFilterControls}) adds a visible label around it.
 *
 * Purely presentational; the caller owns the URL and resets page to 1 on change.
 *
 * @param rarity - Selected rarity, or '' for all.
 * @param onRarityChange - Called with the next rarity ('' clears it).
 * @param wide - The seeded viewport shape (from the route), not a local media query, so
 *   the control never flashes the mobile shape on a desktop reload.
 * @param className - Optional wrapper class (e.g. a fixed width for the inline control).
 */
export function CardRarityPicker({
  rarity,
  onRarityChange,
  wide,
  className,
}: {
  rarity: Rarity | '';
  onRarityChange: (rarity: Rarity | '') => void;
  wide: boolean;
  className?: string;
}) {
  const { t } = useTranslation('common');

  if (!wide) {
    return (
      <div className={className}>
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
      </div>
    );
  }

  return (
    <div className={className}>
      <Select
        value={rarity}
        onValueChange={(value) => onRarityChange((value as Rarity | null) ?? '')}
      >
        <SelectTrigger aria-label={t('cardBrowser.rarity')} controlSize="sm">
          <SelectValue>
            <span className="inline-flex items-center gap-2">
              {rarity === '' ? null : (
                <span aria-hidden="true">
                  <RarityBadge rarity={rarity} size="sm" className="size-2.5" />
                </span>
              )}
              {rarity === '' ? t('cardBrowser.allRarities') : t(`cardBrowser.rarities.${rarity}`)}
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
    </div>
  );
}
