import { useId } from 'react';
import { useTranslation } from 'react-i18next';

import { FormatSchema, type Format } from '@decksmith/schema/primitives/enums';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SheetStackPage,
  SheetStackRow,
  ToggleGroup,
  ToggleGroupItem,
  useSheetStack,
} from '@decksmith/web-ui';

import { ALL_FILTER_VALUE } from './all-filter-value';
import { filterControlSize } from './filter-control-size';

/** The {@link SheetStackPage} id for the format sub-page on mobile. */
const FORMAT_PAGE_ID = 'format';

/**
 * The format sub-page's option list: a vertical single-select group where picking a format selects
 * it and returns to the filters. Lives inside the {@link SheetStackPage}, so it may call
 * {@link useSheetStack} (the top-level picker must not — on desktop there is no `SheetStack`).
 */
function FormatOptions({
  format,
  onFormatChange,
}: {
  format: Format | undefined;
  onFormatChange: (format: Format | undefined) => void;
}) {
  const { t } = useTranslation('common');
  const { back } = useSheetStack();
  return (
    <ToggleGroup
      value={[format ?? ALL_FILTER_VALUE]}
      onValueChange={(values) => {
        const value = values.at(0);
        onFormatChange(
          value === ALL_FILTER_VALUE || value === undefined ? undefined : (value as Format)
        );
        back();
      }}
      aria-label={t('cardBrowser.format')}
      orientation="vertical"
      variant="secondary"
      spacing={2}
      touch
      className="w-full"
    >
      <ToggleGroupItem value={ALL_FILTER_VALUE}>{t('cardBrowser.anyFormat')}</ToggleGroupItem>
      {FormatSchema.options.map((option) => (
        <ToggleGroupItem key={option} value={option}>
          {t(`cardBrowser.formats.${option}`)}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

/**
 * Single-select format-legality filter. On wide viewports a `Select`; on narrow ones (where a
 * popover must not stack over the filter sheet, and eleven formats are too many for an inline toggle
 * group) a {@link SheetStackRow} that opens a {@link SheetStackPage} — a full-sheet list where
 * picking a format selects it and returns. An explicit "All formats" option clears it. Both shapes
 * carry the current value in their accessible name, so a screen reader announces the selection.
 *
 * On narrow viewports it must sit inside a `SheetStack` (the filter drawer provides one).
 * Purely presentational; the caller owns the URL and resets page to 1 on change.
 *
 * @param format - Selected format, or undefined for any.
 * @param onFormatChange - Called with the next format (undefined clears it).
 * @param wide - The seeded viewport shape (from the route), not a local media query, so the
 *   control's shape never flashes the mobile form on a desktop reload.
 * @param className - Optional wrapper class.
 * @param labelId - Id of an existing visible "Format" label to name the Select with (the full
 *   panel passes its heading). Without it the Select names itself via an sr-only label. Ignored on
 *   narrow viewports, where the row names itself.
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

  if (!wide) {
    const valueLabel =
      format === undefined ? t('cardBrowser.anyFormat') : t(`cardBrowser.formats.${format}`);
    return (
      <>
        <SheetStackRow
          label={t('cardBrowser.format')}
          value={valueLabel}
          pageId={FORMAT_PAGE_ID}
          className={className}
        />
        <SheetStackPage
          id={FORMAT_PAGE_ID}
          title={t('cardBrowser.format')}
          backLabel={t('cardBrowser.backToFilters')}
        >
          <FormatOptions format={format} onFormatChange={onFormatChange} />
        </SheetStackPage>
      </>
    );
  }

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
