import type { RefObject } from 'react';
import type { FIELD_CONTROL } from '../../field-control';
import { OptionList } from '../option-list/option-list';
import type { OptionVirtualizer } from '../option-virtualizer.types';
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
  /** From `useVirtualOptions`: joins the list's virtualizer to the Root. */
  virtualizerRef: RefObject<OptionVirtualizer | null>;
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
  virtualizerRef,
}: InlineSearchListProps) {
  // A column: the search stays, the list takes the rest of the height its parent
  // gives it (a sheet sub-page) and scrolls inside its own rounded well, scrollbar included.
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2 pt-1">
      {/* Kept at its height: only the list gives way to the column. */}
      <div className="shrink-0">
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
        virtualizerRef={virtualizerRef}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain scroll-py-1 rounded-surface bg-surface p-1"
      />
    </div>
  );
}
