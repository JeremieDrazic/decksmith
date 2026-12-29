import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { FormatSchema, type Format } from '@decksmith/schema/primitives/enums';
import {
  SearchableSelect,
  type SearchableSelectProps,
  type SearchOption,
  SheetStackPage,
  SheetStackRow,
  useSheetStack,
} from '@decksmith/web-ui';

import { ALL_FILTER_VALUE } from './all-filter-value';
import { filterControlSize } from './filter-control-size';

/** The {@link SheetStackPage} id for the format sub-page on mobile. */
const FORMAT_PAGE_ID = 'format';

/**
 * The format sub-page's content: the same searchable list, rendered inline, where picking a format
 * selects it and returns to the filters. Lives inside the {@link SheetStackPage}, so it may call
 * {@link useSheetStack} (the top-level picker must not — on desktop there is no `SheetStack`).
 *
 * The stack keeps its pages mounted, so a pick also remounts the list: the next visit starts from an
 * empty search showing every format, not the stale query that only matched the one just picked.
 */
function InlineFormatList(props: SearchableSelectProps) {
  const { back } = useSheetStack();
  const [visit, setVisit] = useState(0);
  return (
    <SearchableSelect
      key={visit}
      {...props}
      inline
      onChange={(value) => {
        props.onChange(value);
        setVisit((count) => count + 1);
        back();
      }}
    />
  );
}

/**
 * Single-select format-legality filter, on the search-location rule (design-rules.md): eleven formats
 * are a closed long list, so the search only helps find one. On wide viewports a
 * {@link SearchableSelect} (a button-like trigger, the search at the top of its popup); on narrow
 * ones, where a popup must not stack over the filter sheet, a {@link SheetStackRow} that opens a
 * {@link SheetStackPage} rendering the same list inline — picking a format selects it and returns.
 * An explicit "All formats" option clears it.
 *
 * On narrow viewports it must sit inside a `SheetStack` (the filter drawer provides one).
 * Purely presentational; the caller owns the URL and resets page to 1 on change.
 *
 * @param format - Selected format, or undefined for any.
 * @param onFormatChange - Called with the next format (undefined clears it).
 * @param wide - The seeded viewport shape (from the route), not a local media query, so the
 *   control's shape never flashes the mobile form on a desktop reload.
 * @param id - Control id: the trigger, paired with the caller's visible "Format" heading (wide), or
 *   the sub-page's search field (narrow).
 * @param className - Optional wrapper class.
 */
export function CardFormatPicker({
  format,
  onFormatChange,
  wide,
  id,
  className,
}: {
  format: Format | undefined;
  onFormatChange: (format: Format | undefined) => void;
  wide: boolean;
  id: string;
  className?: string;
}) {
  const { t } = useTranslation('common');

  const options: SearchOption[] = [
    { value: ALL_FILTER_VALUE, label: t('cardBrowser.anyFormat') },
    ...FormatSchema.options.map((option) => ({
      value: option,
      label: t(`cardBrowser.formats.${option}`),
    })),
  ];
  const select: SearchableSelectProps = {
    id,
    label: t('cardBrowser.format'),
    value: format ?? ALL_FILTER_VALUE,
    options,
    searchLabel: t('cardBrowser.searchFormats'),
    searchPlaceholder: t('cardBrowser.searchFormats'),
    emptyMessage: t('cardBrowser.noMatchingOption'),
    controlSize: filterControlSize(wide),
    onChange: (value) =>
      onFormatChange(value === ALL_FILTER_VALUE ? undefined : FormatSchema.parse(value)),
  };

  if (!wide) {
    return (
      <>
        <SheetStackRow
          label={t('cardBrowser.format')}
          placeholder={t('cardBrowser.anyFormat')}
          value={format === undefined ? undefined : t(`cardBrowser.formats.${format}`)}
          pageId={FORMAT_PAGE_ID}
          className={className}
        />
        <SheetStackPage
          id={FORMAT_PAGE_ID}
          title={t('cardBrowser.format')}
          backLabel={t('cardBrowser.backToFilters')}
        >
          <InlineFormatList {...select} />
        </SheetStackPage>
      </>
    );
  }

  return (
    <div className={className}>
      <SearchableSelect {...select} />
    </div>
  );
}
