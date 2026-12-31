import { memo } from 'react';
import { useTranslation } from 'react-i18next';

import { FormatSchema, type Format } from '@decksmith/schema/primitives/enums';
import {
  SearchableMultiSelect,
  type SearchableMultiSelectProps,
  type SearchOption,
  SheetStackPage,
  SheetStackRow,
} from '@decksmith/web-ui';

import { filterControlSize } from './filter-control-size';

/** The {@link SheetStackPage} id for the format sub-page on mobile. */
const FORMAT_PAGE_ID = 'format';

/**
 * Multiple-choice format-legality filter: cards legal in any of the chosen formats (OR; nothing
 * chosen = every format, so there is no "All" item). Eleven formats are a closed long list
 * (design-rules.md), so the search only helps find one: on wide viewports a
 * {@link SearchableMultiSelect} (a button-like trigger showing the selection as chips, the search
 * at the top of its popup, which stays open while picking); on narrow ones, where a popup must not
 * stack over the filter sheet, a {@link SheetStackRow} showing the selection as removable chips
 * and opening a {@link SheetStackPage} that renders the same control inline.
 *
 * On narrow viewports it must sit inside a `SheetStack` (the filter drawer provides one).
 * Purely presentational; the caller owns the URL and resets page to 1 on change.
 *
 * @param formats - Selected formats; empty for every format.
 * @param onFormatsChange - Called with the next formats, in the schema's order.
 * @param wide - The seeded viewport shape (from the route), not a local media query, so the
 *   control's shape never flashes the mobile form on a desktop reload.
 * @param id - Control id: the trigger, paired with the caller's visible "Format" heading (wide), or
 *   the sub-page's search field (narrow).
 */
export const CardFormatPicker = memo(function CardFormatPicker({
  formats,
  onFormatsChange,
  wide,
  id,
}: {
  formats: Format[];
  onFormatsChange: (formats: Format[]) => void;
  wide: boolean;
  id: string;
}) {
  const { t } = useTranslation('common');

  const options: SearchOption[] = FormatSchema.options.map((option) => ({
    value: option,
    label: t(`cardBrowser.formats.${option}`),
  }));
  const removeLabel = (label: string) => t('cardBrowser.removeFormat', { format: label });
  const select: SearchableMultiSelectProps = {
    id,
    label: t('cardBrowser.format'),
    controlSize: filterControlSize(wide),
    emptyMessage: t('cardBrowser.noMatchingOption'),
    placeholder: t('cardBrowser.anyFormat'),
    values: formats,
    options,
    searchLabel: t('cardBrowser.searchFormats'),
    searchPlaceholder: t('cardBrowser.searchFormats'),
    removeLabel,
    // Keep the schema's order whatever the picking order, so a choice has one URL.
    onChange: (values) =>
      onFormatsChange(FormatSchema.options.filter((option) => values.includes(option))),
  };

  if (!wide) {
    return (
      <>
        <SheetStackRow
          label={t('cardBrowser.format')}
          placeholder={t('cardBrowser.anyFormat')}
          chips={options.filter((option) => formats.includes(option.value as Format))}
          onRemove={(value) => onFormatsChange(formats.filter((format) => format !== value))}
          removeLabel={removeLabel}
          pageId={FORMAT_PAGE_ID}
        />
        <SheetStackPage
          id={FORMAT_PAGE_ID}
          title={t('cardBrowser.format')}
          backLabel={t('cardBrowser.backToFilters')}
        >
          <SearchableMultiSelect {...select} inline />
        </SheetStackPage>
      </>
    );
  }

  return <SearchableMultiSelect {...select} />;
});
