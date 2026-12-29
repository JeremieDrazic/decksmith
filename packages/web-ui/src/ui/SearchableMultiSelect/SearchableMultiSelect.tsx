import { Combobox } from '@base-ui/react/combobox';
import type { ReactNode } from 'react';
import type { FIELD_CONTROL } from '../../lib/field-control';
import { ChipsTrigger } from '../../lib/searchable/chips-trigger/chips-trigger';
import { InlineSearchList } from '../../lib/searchable/inline-search-list/inline-search-list';
import { SearchablePopup } from '../../lib/searchable/searchable-popup/searchable-popup';
import type { SearchOptionGroup } from '../../lib/searchable/search-option-group.types';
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
  /** Accessible name of a chip's remove button, such as "Remove Foundations". */
  removeLabel: (label: string) => string;
  /** Called with the next list of selected keys, each time an option is toggled. */
  onChange: (values: string[]) => void;
  controlSize?: keyof typeof FIELD_CONTROL.sizes;
  disabled?: boolean;
  invalid?: boolean;
  /** IDs of help/error elements rendered by the caller. */
  describedBy?: string;
  /**
   * Controls above the search, inside the popup (or the inline body), acting on the whole choice,
   * such as an any/all operator. The caller owns their state and labelling.
   */
  header?: ReactNode;
  /**
   * Options to list first, under their own heading, followed by every other option under
   * `restLabel` (the most-known keywords, say). Values absent from `options` are ignored; with
   * none left, the list stays flat.
   */
  suggested?: { label: string; values: string[]; restLabel: string };
  /**
   * Render the search field and the checklist in place, without a trigger or a popup. Use it where
   * the surrounding surface already is the "opened" state, such as a mobile sheet sub-page.
   */
  inline?: boolean;
};

/** Splits the options into the suggested group then the rest, or keeps them flat. */
function groupOptions(
  options: SearchOption[],
  suggested: SearchableMultiSelectProps['suggested']
): SearchOption[] | SearchOptionGroup[] {
  if (!suggested) return options;
  const first = suggested.values
    .map((value) => options.find((option) => option.value === value))
    .filter((option): option is SearchOption => option !== undefined);
  if (first.length === 0) return options;
  const rest = options.filter((option) => !first.includes(option));
  const groups: SearchOptionGroup[] = [{ value: suggested.label, items: first }];
  return rest.length > 0 ? [...groups, { value: suggested.restLabel, items: rest }] : groups;
}

/**
 * A searchable multiple choice over a bounded local list (editions, keywords…). Closed, a
 * field-sized trigger shows one removable chip per selected option (then "+N"); opened, a search
 * field at the top of the popup filters the list below, and the popup stays open while options are
 * picked. The search survives a pick, so several matches can be picked from one search. `inline`
 * renders the same search and list in place (a sheet sub-page), with no trigger and so no chips.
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
  removeLabel,
  onChange,
  controlSize = 'md',
  disabled,
  invalid,
  describedBy,
  inline = false,
  header,
  suggested,
}: SearchableMultiSelectProps) {
  const { draft, popup, typeToOpen } = useSearchDraft();
  const selected = values
    .map((value) => options.find((option) => option.value === value))
    .filter((option): option is SearchOption => option !== undefined);
  const root = {
    ...draft,
    multiple: true as const,
    items: groupOptions(options, suggested),
    value: selected,
    disabled,
    onValueChange: (next: SearchOption[]) => onChange(next.map((option) => option.value)),
  };
  const list = { label, searchLabel, searchPlaceholder, emptyMessage, controlSize, header };

  if (inline) {
    return (
      <Combobox.Root<SearchOption, true> {...root} inline open>
        <InlineSearchList id={id} {...list} />
      </Combobox.Root>
    );
  }

  return (
    <div className="min-w-0">
      <Combobox.Root<SearchOption, true> {...root} {...popup}>
        <ChipsTrigger
          id={id}
          label={label}
          controlSize={controlSize}
          selected={selected}
          placeholder={placeholder}
          removeLabel={removeLabel}
          onRemove={(value) => onChange(values.filter((candidate) => candidate !== value))}
          invalid={invalid}
          disabled={disabled}
          describedBy={describedBy}
          onKeyDown={typeToOpen.onTriggerKeyDown}
        />
        <SearchablePopup {...list} onSearchFocus={typeToOpen.onSearchFocus} />
      </Combobox.Root>
    </div>
  );
}
