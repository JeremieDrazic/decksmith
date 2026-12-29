import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { useSheetStackPageToolbar } from '../../../ui/SheetStack/SheetStack';
import type { FIELD_CONTROL } from '../../field-control';
import { OptionList } from '../option-list/option-list';
import { SearchField } from '../search-field/search-field';

type InlineSearchListProps = {
  /** ID of the search field, the form control of the inline mode. */
  id: string;
  /** Name of the choice: prefixes the search field's name and names the list. */
  label: string;
  searchLabel: string;
  searchPlaceholder?: string;
  emptyMessage: string;
  controlSize: keyof typeof FIELD_CONTROL.sizes;
  /** Controls above the search, such as a match operator; they act on the whole choice. */
  header?: ReactNode;
};

/**
 * The in-place body of a searchable selector (`inline`): the search field on top of the option
 * list, for a surface that already is the opened state, such as a mobile sheet sub-page. Render it
 * inside an `inline open` Combobox.Root.
 */
export function InlineSearchList({
  id,
  label,
  searchLabel,
  searchPlaceholder,
  emptyMessage,
  controlSize,
  header,
}: InlineSearchListProps) {
  // In a sheet sub-page, the header and the search join the page's pinned toolbar, so they stay in
  // reach while the list scrolls; elsewhere they render in place.
  const toolbar = useSheetStackPageToolbar();
  const top = (
    <>
      {header}
      <SearchField
        id={id}
        label={searchLabel}
        choiceLabel={label}
        placeholder={searchPlaceholder}
        controlSize={controlSize}
      />
    </>
  );
  return (
    <div className="grid min-w-0 gap-2 pt-1">
      {toolbar ? createPortal(top, toolbar) : top}
      {/* A list inside a raised panel sits on the surface tone, so it reads as one inset group. */}
      <OptionList
        label={label}
        emptyMessage={emptyMessage}
        controlSize={controlSize}
        className="rounded-surface bg-surface p-1"
      />
    </div>
  );
}
