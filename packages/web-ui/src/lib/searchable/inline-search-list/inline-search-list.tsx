import type { ReactNode } from 'react';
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
  // A column: the header and the search stay, the list takes the rest of the height its parent
  // gives it (a sheet sub-page) and scrolls inside its own rounded well, scrollbar included.
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2 pt-1">
      {/* Kept at their height: only the list gives way to the column. */}
      <div className="grid shrink-0 gap-2">
        {header}
        <SearchField
          id={id}
          label={searchLabel}
          choiceLabel={label}
          placeholder={searchPlaceholder}
          controlSize={controlSize}
        />
      </div>
      {/* A list inside a raised panel sits on the surface tone, so it reads as one inset group. */}
      <OptionList
        label={label}
        emptyMessage={emptyMessage}
        controlSize={controlSize}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain scroll-py-1 rounded-surface bg-surface p-1"
      />
    </div>
  );
}
