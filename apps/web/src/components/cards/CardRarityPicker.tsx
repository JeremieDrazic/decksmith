import { useId } from 'react';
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

import { ALL_FILTER_VALUE } from './all-filter-value';
import { filterControlSize } from './filter-control-size';

/**
 * Single-select rarity filter: a `Select` on wide viewports, a toggle group with an
 * explicit "all" option on narrow ones (where a wider touch target beats a dropdown).
 * The Select's accessible name combines the "Rarity" label with the current value, so a
 * screen reader announces the selection (an `aria-label` would override the value). The
 * toggle group names itself "Rarity" and conveys the value through the pressed option.
 *
 * Purely presentational; the caller owns the URL and resets page to 1 on change.
 *
 * @param rarity - Selected rarity, or '' for all.
 * @param onRarityChange - Called with the next rarity ('' clears it).
 * @param wide - The seeded viewport shape (from the route), not a local media query, so
 *   the control never flashes the mobile shape on a desktop reload.
 * @param className - Optional wrapper class (e.g. a fixed width for the inline control).
 * @param labelId - Id of an existing visible "Rarity" label to name the Select with (the
 *   full panel passes its heading). Without it the Select names itself via an sr-only
 *   label, so the inline control still announces "Rarity".
 */
export function CardRarityPicker({
  rarity,
  onRarityChange,
  wide,
  className,
  labelId,
}: {
  rarity: Rarity | '';
  onRarityChange: (rarity: Rarity | '') => void;
  wide: boolean;
  className?: string;
  labelId?: string;
}) {
  const { t } = useTranslation('common');
  const fallbackLabelId = useId();
  const valueId = useId();

  if (!wide) {
    return (
      <div className={className}>
        <ToggleGroup
          value={[rarity || ALL_FILTER_VALUE]}
          onValueChange={(values) => {
            const value = values.at(0);
            onRarityChange(
              value === ALL_FILTER_VALUE || value === undefined ? '' : (value as Rarity)
            );
          }}
          aria-label={t('cardBrowser.rarity')}
          variant="secondary"
          spacing={2}
          touch
          className="flex-wrap"
        >
          <ToggleGroupItem value={ALL_FILTER_VALUE}>{t('cardBrowser.allRarities')}</ToggleGroupItem>
          {RaritySchema.options.map((option) => (
            <ToggleGroupItem key={option} value={option} className="gap-1.5">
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
      {labelId === undefined ? (
        <span id={fallbackLabelId} className="sr-only">
          {t('cardBrowser.rarity')}
        </span>
      ) : null}
      <Select
        value={rarity}
        onValueChange={(value) => onRarityChange((value as Rarity | null) ?? '')}
      >
        <SelectTrigger
          aria-labelledby={`${labelId ?? fallbackLabelId} ${valueId}`}
          controlSize={filterControlSize(wide)}
        >
          <SelectValue>
            <span id={valueId} className="inline-flex items-center gap-2">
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
