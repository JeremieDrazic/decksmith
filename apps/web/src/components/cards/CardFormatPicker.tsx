import { useId } from 'react';
import { useTranslation } from 'react-i18next';

import { FormatSchema, type Format } from '@decksmith/schema/primitives/enums';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@decksmith/web-ui';

import { filterControlSize } from './filter-control-size';

/**
 * Single-select format-legality filter: a `Select` on both viewports (unlike the few-option
 * colour and rarity controls, eleven formats are too many for a touch toggle group), larger
 * on narrow ones for the touch target. An explicit "All formats" option clears it. The
 * trigger's accessible name combines the "Format" label with the current value, so a screen
 * reader announces the selection (an `aria-label` would override the value).
 *
 * Purely presentational; the caller owns the URL and resets page to 1 on change.
 *
 * @param format - Selected format, or undefined for any.
 * @param onFormatChange - Called with the next format (undefined clears it).
 * @param wide - The seeded viewport shape (from the route), not a local media query, so the
 *   control's size never flashes the mobile shape on a desktop reload.
 * @param className - Optional wrapper class.
 * @param labelId - Id of an existing visible "Format" label to name the Select with (the full
 *   panel passes its heading). Without it the Select names itself via an sr-only label.
 */
export function CardFormatPicker({
  format,
  onFormatChange,
  wide,
  className,
  labelId,
}: {
  format: Format | undefined;
  onFormatChange: (format: Format | undefined) => void;
  wide: boolean;
  className?: string;
  labelId?: string;
}) {
  const { t } = useTranslation('common');
  const fallbackLabelId = useId();
  const valueId = useId();

  return (
    <div className={className}>
      {labelId === undefined ? (
        <span id={fallbackLabelId} className="sr-only">
          {t('cardBrowser.format')}
        </span>
      ) : null}
      <Select
        value={format ?? ''}
        onValueChange={(value) => onFormatChange(value ? (value as Format) : undefined)}
      >
        <SelectTrigger
          aria-labelledby={`${labelId ?? fallbackLabelId} ${valueId}`}
          controlSize={filterControlSize(wide)}
        >
          <SelectValue>
            <span id={valueId}>
              {format === undefined
                ? t('cardBrowser.anyFormat')
                : t(`cardBrowser.formats.${format}`)}
            </span>
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="">{t('cardBrowser.anyFormat')}</SelectItem>
          {FormatSchema.options.map((option) => (
            <SelectItem key={option} value={option}>
              {t(`cardBrowser.formats.${option}`)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
