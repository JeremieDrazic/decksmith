import { memo, useId } from 'react';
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

import { filterControlSize } from './filter-control-size';

/**
 * Multiple-choice rarity filter: cards at any of the chosen rarities (OR; nothing chosen = every
 * rarity, so there is no "All" item). A multiple `Select` on wide viewports, a multiple toggle group
 * on narrow ones (where a wider touch target beats a dropdown). The Select's accessible name
 * combines the "Rarity" label with the current value, so a screen reader announces the selection
 * (an `aria-label` would override the value). The toggle group names itself "Rarity" and conveys
 * the value through its pressed items.
 *
 * Purely presentational; the caller owns the URL and resets page to 1 on change.
 *
 * @param rarities - Selected rarities; empty for every rarity.
 * @param onRaritiesChange - Called with the next rarities, in the schema's order.
 * @param wide - The seeded viewport shape (from the route), not a local media query, so
 *   the control never flashes the mobile shape on a desktop reload.
 * @param className - Optional wrapper class (e.g. a fixed width for the inline control).
 * @param labelId - Id of an existing visible "Rarity" label to name the Select with (the
 *   full panel passes its heading). Without it the Select names itself via an sr-only
 *   label, so the inline control still announces "Rarity".
 */
export const CardRarityPicker = memo(function CardRarityPicker({
  rarities,
  onRaritiesChange,
  wide,
  className,
  labelId,
}: {
  rarities: Rarity[];
  onRaritiesChange: (rarities: Rarity[]) => void;
  wide: boolean;
  className?: string;
  labelId?: string;
}) {
  const { t } = useTranslation('common');
  const fallbackLabelId = useId();
  const valueId = useId();
  // Keep the schema's order (common → bonus) whatever the picking order, so the URL and the
  // chips read the same for the same choice.
  const change = (values: unknown[]) =>
    onRaritiesChange(RaritySchema.options.filter((option) => values.includes(option)));

  if (!wide) {
    return (
      <div className={className}>
        <ToggleGroup
          multiple
          value={rarities}
          onValueChange={change}
          aria-label={t('cardBrowser.rarity')}
          variant="secondary"
          spacing={2}
          touch
          className="flex-wrap"
        >
          {RaritySchema.options.map((option) => (
            <ToggleGroupItem key={option} value={option}>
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
      <Select multiple value={rarities} onValueChange={(values) => change(values ?? [])}>
        <SelectTrigger
          aria-labelledby={`${labelId ?? fallbackLabelId} ${valueId}`}
          controlSize={filterControlSize(wide)}
        >
          <SelectValue>
            <span id={valueId} className="truncate">
              {rarities.length === 0
                ? t('cardBrowser.allRarities')
                : rarities.map((rarity) => t(`cardBrowser.rarities.${rarity}`)).join(', ')}
            </span>
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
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
});
