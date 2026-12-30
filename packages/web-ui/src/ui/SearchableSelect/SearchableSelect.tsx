import { Combobox } from '@base-ui/react/combobox';
import type { FIELD_CONTROL } from '../../lib/field-control';
import { InlineSearchList } from '../../lib/searchable/inline-search-list/inline-search-list';
import { SearchablePopup } from '../../lib/searchable/searchable-popup/searchable-popup';
import { SearchableTrigger } from '../../lib/searchable/searchable-trigger/searchable-trigger';
import type { SearchOption } from '../../lib/searchable/search-option.types';
import { useSearchDraft } from '../../lib/searchable/use-search-draft/use-search-draft';
import { useVirtualOptions } from '../../lib/searchable/use-virtual-options/use-virtual-options';

export type { SearchOption } from '../../lib/searchable/search-option.types';

type ControlSize = keyof typeof FIELD_CONTROL.sizes;

export type SearchableSelectProps = {
  /** ID of the form control: the trigger, or the search field when `inline`. */
  id: string;
  /** Accessible name of the choice; keep it consistent with the caller's visible label. */
  label: string;
  /** Selected option key. An empty string represents the unfiltered choice. */
  value: string;
  /** Local options, filtered by label and key. Icons should be decorative. */
  options: SearchOption[];
  /** Accessible name of the search field at the top of the list. */
  searchLabel: string;
  searchPlaceholder?: string;
  emptyMessage: string;
  /** Called on committed selection, including the empty choice, never for a search draft. */
  onChange: (value: string) => void;
  controlSize?: ControlSize;
  disabled?: boolean;
  invalid?: boolean;
  /** IDs of help/error elements rendered by the caller. */
  describedBy?: string;
  /**
   * Render the search field and the list in place, without a trigger or a popup. Use it where the
   * surrounding surface already is the "opened" state, such as a mobile sheet sub-page.
   */
  inline?: boolean;
};

/**
 * A searchable single choice over a bounded local list (edition, format…). Closed, a button-like
 * trigger shows the committed choice; opened, a search field at the top of the popup filters the
 * options below. Abandoning a search leaves the committed choice untouched. `inline` renders the same
 * search and list in place, for a surface that is already the opened state (a sheet sub-page).
 *
 * Use it for closed lists too long to scan at a glance (more than ~10 options); a short list is a
 * plain `Select`, and free-text entry is an editable field. See design-rules.md.
 */
export function SearchableSelect({
  id,
  label,
  value,
  options,
  searchLabel,
  searchPlaceholder,
  emptyMessage,
  onChange,
  controlSize = 'md',
  disabled,
  invalid,
  describedBy,
  inline = false,
}: SearchableSelectProps) {
  const { draft, popup, typeToOpen } = useSearchDraft();
  const virtual = useVirtualOptions();
  const root = {
    ...draft,
    ...virtual.root,
    items: options,
    value: options.find((option) => option.value === value) ?? null,
    disabled,
    onValueChange: (option: SearchOption | null) => {
      if (option !== null) onChange(option.value);
    },
  };
  const list = {
    label,
    searchLabel,
    searchPlaceholder,
    emptyMessage,
    controlSize,
    virtualizerRef: virtual.virtualizerRef,
  };

  if (inline) {
    return (
      <Combobox.Root<SearchOption> {...root} inline open>
        <InlineSearchList id={id} {...list} />
      </Combobox.Root>
    );
  }

  return (
    <div className="min-w-0">
      <Combobox.Root<SearchOption> {...root} {...popup}>
        <SearchableTrigger
          id={id}
          label={label}
          controlSize={controlSize}
          invalid={invalid}
          describedBy={describedBy}
          onKeyDown={typeToOpen.onTriggerKeyDown}
        >
          <Combobox.Value>
            {(option: SearchOption | null) => (
              <>
                {option?.icon}
                <span className="min-w-0 flex-1 truncate">{option?.label}</span>
              </>
            )}
          </Combobox.Value>
        </SearchableTrigger>
        <SearchablePopup {...list} onSearchFocus={typeToOpen.onSearchFocus} />
      </Combobox.Root>
    </div>
  );
}
