import { Combobox } from '@base-ui/react/combobox';
import { cn } from '../../lib/cn';
import type { FIELD_CONTROL } from '../../lib/field-control';
import { InlineSearchList } from '../../lib/searchable/inline-search-list/inline-search-list';
import { SearchablePopup } from '../../lib/searchable/searchable-popup/searchable-popup';
import { SearchableTrigger } from '../../lib/searchable/searchable-trigger/searchable-trigger';
import type { SearchOption } from '../../lib/searchable/search-option.types';
import { useSearchDraft } from '../../lib/searchable/use-search-draft/use-search-draft';

export type SearchableMultiSelectProps = {
  /** ID of the form control: the trigger, or the search field when `inline`. */
  id: string;
  /** Accessible name of the choice; keep it consistent with the caller's visible label. */
  label: string;
  /** Selected option keys; selection order is preserved. */
  values: string[];
  /** Local options, filtered by label and key. Icons should be decorative. */
  options: SearchOption[];
  /** Accessible name of the search field at the top of the list. */
  searchLabel: string;
  searchPlaceholder?: string;
  emptyMessage: string;
  /** Trigger text while nothing is selected, such as "All editions". */
  placeholder: string;
  /** Trigger text for two or more selected values, such as "3 selected". */
  summaryLabel: (count: number) => string;
  /** Called with the next list of selected keys, each time an option is toggled. */
  onChange: (values: string[]) => void;
  controlSize?: keyof typeof FIELD_CONTROL.sizes;
  disabled?: boolean;
  invalid?: boolean;
  /** IDs of help/error elements rendered by the caller. */
  describedBy?: string;
  /**
   * Render the search field and the checklist in place, without a trigger or a popup. Use it where
   * the surrounding surface already is the "opened" state, such as a mobile sheet sub-page.
   */
  inline?: boolean;
};

/**
 * A searchable multiple choice over a bounded local list (editions, keywords…). Closed, a
 * button-like trigger summarises the selection; opened, a search field at the top of the popup
 * filters a checklist below, and the popup stays open while options are ticked. The search survives
 * a tick, so several matches can be picked from one search. Removable chips of the selection belong
 * to the caller's active-filters area, not to this control. `inline` renders the same search and
 * checklist in place (a sheet sub-page).
 *
 * Use it for closed lists too long to scan at a glance (more than ~10 options). See
 * design-rules.md.
 */
export function SearchableMultiSelect({
  id,
  label,
  values,
  options,
  searchLabel,
  searchPlaceholder,
  emptyMessage,
  placeholder,
  summaryLabel,
  onChange,
  controlSize = 'md',
  disabled,
  invalid,
  describedBy,
  inline = false,
}: SearchableMultiSelectProps) {
  const { draft, popup, typeToOpen } = useSearchDraft();
  const selected = values
    .map((value) => options.find((option) => option.value === value))
    .filter((option): option is SearchOption => option !== undefined);
  const root = {
    ...draft,
    multiple: true as const,
    items: options,
    value: selected,
    disabled,
    onValueChange: (next: SearchOption[]) => onChange(next.map((option) => option.value)),
  };
  const list = { label, searchLabel, searchPlaceholder, emptyMessage, controlSize, multiple: true };

  if (inline) {
    return (
      <Combobox.Root<SearchOption, true> {...root} inline open>
        <InlineSearchList id={id} {...list} />
      </Combobox.Root>
    );
  }

  const [only] = selected;
  return (
    <div className="min-w-0">
      <Combobox.Root<SearchOption, true> {...root} {...popup}>
        <SearchableTrigger
          id={id}
          label={label}
          controlSize={controlSize}
          invalid={invalid}
          describedBy={describedBy}
          onKeyDown={typeToOpen.onTriggerKeyDown}
        >
          <span className="flex min-w-0 flex-1 items-center gap-2">
            {selected.length === 1 && only ? only.icon : null}
            <span
              className={cn(
                'min-w-0 flex-1 truncate',
                selected.length > 0 ? null : 'text-text-muted'
              )}
            >
              {selected.length === 0
                ? placeholder
                : selected.length === 1 && only
                  ? only.label
                  : summaryLabel(selected.length)}
            </span>
          </span>
        </SearchableTrigger>
        <SearchablePopup {...list} onSearchFocus={typeToOpen.onSearchFocus} />
      </Combobox.Root>
    </div>
  );
}
