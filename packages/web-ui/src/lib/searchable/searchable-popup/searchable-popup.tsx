import { Combobox } from '@base-ui/react/combobox';
import { useContext, type FocusEvent, type ReactNode } from 'react';
import { cn } from '../../cn';
import type { FIELD_CONTROL } from '../../field-control';
import { POPUP_ANIMATION } from '../../floating/animations';
import { LIST_MAX_HEIGHT } from '../../floating/list-max-height';
import { ModalLayerContext } from '../../floating/modal-layer-context';
import { OptionList } from '../option-list/option-list';
import { SearchField } from '../search-field/search-field';

type SearchablePopupProps = {
  /** Names the popup dialog: the choice it belongs to. */
  label: string;
  searchLabel: string;
  searchPlaceholder?: string;
  emptyMessage: string;
  controlSize: keyof typeof FIELD_CONTROL.sizes;
  /** Controls above the search, such as a match operator; they act on the whole choice. */
  header?: ReactNode;
  onSearchFocus?: (event: FocusEvent<HTMLInputElement>) => void;
};

/**
 * The portalled popup of a searchable selector (SearchableSelect, SearchableMultiSelect): the
 * floating-panel surface with the search field on top and the option list below. It rises to the
 * modal layer inside a Dialog/Drawer, and stays inside the viewport and at least as wide as its
 * trigger. It must render inside a Base UI `Combobox.Root`.
 */
export function SearchablePopup({
  label,
  searchLabel,
  searchPlaceholder,
  emptyMessage,
  controlSize,
  header,
  onSearchFocus,
}: SearchablePopupProps) {
  const inModal = useContext(ModalLayerContext);
  return (
    <Combobox.Portal>
      <Combobox.Positioner
        className={inModal ? 'z-modal' : 'z-dropdown'}
        sideOffset={4}
        align="start"
        collisionPadding={8}
      >
        <Combobox.Popup
          aria-label={label}
          className={cn(
            // Base UI's positioner variables: never past the viewport, never narrower than the trigger.
            'flex max-h-[var(--available-height)] max-w-[var(--available-width)] min-w-[var(--anchor-width)] flex-col',
            'rounded-surface bg-surface-raised p-1 shadow-popover outline-none',
            POPUP_ANIMATION
          )}
        >
          {/* Inner gutter: the search field's focus ring stays visible at the popup edge. */}
          <div className="grid gap-2 p-1">
            {header}
            <SearchField
              label={searchLabel}
              placeholder={searchPlaceholder}
              controlSize={controlSize}
              onFocus={onSearchFocus}
            />
          </div>
          <OptionList
            label={label}
            emptyMessage={emptyMessage}
            controlSize={controlSize}
            // The popup's list is height-bound, so it scrolls itself and keeps the scroll inside.
            // Inline, the list grows with the sheet: a contained scroller there swallowed the
            // touch scroll of the whole sub-page.
            className={cn(
              LIST_MAX_HEIGHT,
              'min-h-0 flex-1 overflow-y-auto overscroll-contain scroll-py-1 p-1'
            )}
          />
        </Combobox.Popup>
      </Combobox.Positioner>
    </Combobox.Portal>
  );
}
