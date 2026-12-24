import { Combobox } from '@base-ui/react/combobox';
import { Check, ChevronDown, X } from 'lucide-react';
import { useRef } from 'react';
import { FIELD_CONTROL } from '../../lib/field-control';
import { CONTROL_MIN_HEIGHT } from '../../lib/sizing/control-min-height';
import { cn } from '../../lib/cn';
import type { SearchOption } from '../SearchableSelect/SearchableSelect';

/**
 * Per-size text and icon scale (the height floor comes from {@link CONTROL_MIN_HEIGHT}).
 * Unlike the single-select control the height is a minimum, not a fixed value: selected
 * chips wrap to new rows and the control grows.
 *
 * `md` is the smallest size: a chip with a 24px remove target (WCAG 2.5.8) needs a ≥36px
 * (`md`) row to sit in, so a chip-bearing control never offers `sm` (32px) — see
 * design-rules.md.
 */
const MULTI_TEXT = {
  md: 'text-sm [&_svg:not([class*="size-"])]:size-4',
  lg: 'text-sm [&_svg:not([class*="size-"])]:size-5',
} as const;

export type SearchableMultiSelectProps = {
  /** Native input ID, paired with the caller's visible label. */
  id: string;
  /** Accessible name; keep it consistent with the visible label. */
  label: string;
  /** Selected option keys; selection order is preserved. */
  values: string[];
  /** Local options, filtered by label and key. Icons should be decorative. */
  options: SearchOption[];
  emptyMessage: string;
  /** Accessible label for a chip's remove button, built from the option's label. */
  removeLabel: (optionLabel: string) => string;
  /** Shown in the input only while nothing is selected. */
  placeholder?: string;
  /** Called with the next list of selected keys (a removal or a toggle). */
  onChange: (values: string[]) => void;
  controlSize?: keyof typeof MULTI_TEXT;
  disabled?: boolean;
  invalid?: boolean;
  /** IDs of help/error elements rendered by the caller. */
  describedBy?: string;
};

/**
 * A searchable multiple selection inside a scrollable panel. Committed values show as
 * removable chips beside the input; the list keeps every option (selected ones carry a
 * check), so a value toggles off from the list as well as from its chip. Built on Base
 * UI's multiselectable Combobox, so chip keyboard navigation and Backspace-to-remove come
 * for free. Presentational: the caller owns the options and the selected keys.
 */
export function SearchableMultiSelect({
  id,
  label,
  values,
  options,
  emptyMessage,
  removeLabel,
  placeholder,
  onChange,
  controlSize = 'md',
  disabled,
  invalid,
  describedBy,
}: SearchableMultiSelectProps) {
  const host = useRef<HTMLDivElement>(null);
  const selected = values
    .map((value) => options.find((option) => option.value === value))
    .filter((option): option is SearchOption => option !== undefined);
  return (
    <div ref={host} className="min-w-0">
      <Combobox.Root<SearchOption, true>
        multiple
        modal={false}
        disabled={disabled}
        openOnInputClick
        items={options}
        value={selected}
        isItemEqualToValue={(a, b) => a.value === b.value}
        itemToStringLabel={(option) => option.label}
        filter={(option, query) =>
          `${option.label} ${option.value}`
            .toLocaleLowerCase()
            .includes(query.trim().toLocaleLowerCase())
        }
        onValueChange={(next) => onChange(next.map((option) => option.value))}
      >
        <Combobox.Chips
          className={cn(
            FIELD_CONTROL.base,
            CONTROL_MIN_HEIGHT[controlSize],
            MULTI_TEXT[controlSize],
            // py-0.5 (not py-1): the row is border-box, so input/chip height + vertical padding
            // + the 1px border must stay under the CONTROL_MIN_HEIGHT floor, or the control
            // drifts off-scale (28 + 8 + 2 = 38 > 36). 28 + 4 + 2 = 34 keeps the 36 floor.
            'flex w-full flex-wrap items-center gap-1 px-2 py-0.5'
          )}
          aria-label={label}
        >
          {selected.map((option) => (
            <Combobox.Chip
              key={option.value}
              className="flex items-center gap-1 rounded-badge border border-border bg-surface-raised py-0.5 pl-2 pr-0.5"
            >
              {option.icon}
              <span className="max-w-40 truncate">{option.label}</span>
              <Combobox.ChipRemove
                aria-label={removeLabel(option.label)}
                className="grid size-6 shrink-0 place-items-center rounded-badge text-text-muted hover:text-text focus-visible:ring-2 focus-visible:ring-border-focus"
              >
                <X className="size-3" aria-hidden="true" />
              </Combobox.ChipRemove>
            </Combobox.Chip>
          ))}
          <Combobox.Input
            id={id}
            aria-label={label}
            aria-invalid={invalid ? true : undefined}
            aria-describedby={describedBy}
            placeholder={selected.length === 0 ? placeholder : undefined}
            onFocus={(event) => event.currentTarget.select()}
            className="h-7 min-w-24 flex-1 bg-transparent text-inherit placeholder:text-text-muted outline-none"
          />
          <Combobox.Trigger
            aria-label={label}
            tabIndex={-1}
            aria-hidden="true"
            className="grid h-7 w-7 shrink-0 place-items-center text-text-muted"
          >
            <ChevronDown className="size-4" aria-hidden="true" />
          </Combobox.Trigger>
        </Combobox.Chips>
        <Combobox.Portal container={host}>
          <Combobox.Positioner
            className="relative! inset-auto! w-full! transform-none!"
            sideOffset={0}
          >
            <Combobox.Popup className="mt-1 rounded-interactive bg-surface p-1">
              <Combobox.Empty className="px-2 text-sm text-text-muted">
                {emptyMessage}
              </Combobox.Empty>
              <Combobox.List className="max-h-48 overflow-y-auto overscroll-contain">
                {(option: SearchOption) => (
                  <Combobox.Item
                    key={option.value}
                    value={option}
                    className="flex min-h-11 items-center gap-2 rounded-interactive px-2 text-sm data-[highlighted]:bg-surface-hover md:min-h-8"
                  >
                    {option.icon}
                    <span className="min-w-0 flex-1 break-words">{option.label}</span>
                    <Combobox.ItemIndicator>
                      <Check className="size-4 text-accent-text" aria-hidden="true" />
                    </Combobox.ItemIndicator>
                  </Combobox.Item>
                )}
              </Combobox.List>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
    </div>
  );
}
