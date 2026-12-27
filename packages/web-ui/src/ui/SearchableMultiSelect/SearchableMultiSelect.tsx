import { Combobox } from '@base-ui/react/combobox';
import { Check, ChevronDown, X } from 'lucide-react';
import { useContext, useRef } from 'react';
import { FIELD_CONTROL } from '../../lib/field-control';
import { POPUP_ANIMATION } from '../../lib/floating/animations';
import { LIST_MAX_HEIGHT } from '../../lib/floating/list-max-height';
import { OPTION_HIGHLIGHT } from '../../lib/floating/option-highlight';
import { ModalLayerContext } from '../../lib/floating/modal-layer-context';
import { CONTROL_MIN_HEIGHT } from '../../lib/sizing/control-min-height';
import { CONTROL_TEXT } from '../../lib/sizing/control-text';
import { cn } from '../../lib/cn';
import type { SearchOption } from '../SearchableSelect/SearchableSelect';

/**
 * Per-size scale. The row's height floor comes from {@link CONTROL_MIN_HEIGHT}; unlike the
 * single-select the height is a *minimum*, not fixed — selected chips wrap to new rows and
 * the control grows. The chips adapt **down** to the control's size rather than the control
 * growing to fit a chip: the input, chip remove button and trigger shrink per size so a
 * single row sits exactly at the floor (border-box: child height + vertical padding + the
 * 1px border must stay under the floor, or the control drifts off-scale).
 *
 * The remove target follows the size: `lg` (mobile, touch) keeps the 24px WCAG 2.5.8 target;
 * `sm`/`md` (desktop, pointer) use a smaller target that fits the shorter row. See
 * design-rules.md.
 *
 * Text size is NOT here — it comes from the shared {@link CONTROL_TEXT} (the same source
 * {@link FIELD_CONTROL} uses), so this control reads at exactly the size of a plain Select on
 * the same row instead of drifting a size larger.
 */
const MULTI_SCALE = {
  // sm: chip/input 24 + 4 (py-0.5) + 2 (border) = 30 ≤ 32 floor.
  sm: {
    pad: 'py-0.5',
    input: 'h-6',
    chip: 'h-6',
    remove: 'size-5',
    trigger: 'size-6',
  },
  // md: 28 + 4 + 2 = 34 ≤ 36 floor.
  md: {
    pad: 'py-0.5',
    input: 'h-7',
    chip: 'h-7',
    remove: 'size-6',
    trigger: 'size-7',
  },
  // lg: 32 + 8 (py-1) + 2 = 42 ≤ 44 floor; 24px remove for touch.
  lg: {
    pad: 'py-1',
    input: 'h-8',
    chip: 'h-8',
    remove: 'size-6',
    trigger: 'size-8',
  },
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
  controlSize?: keyof typeof MULTI_SCALE;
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
  const inModal = useContext(ModalLayerContext);
  // Anchor the list to the whole bordered field. Base UI's Combobox positions against its input by
  // default, so --anchor-width would be the input's width (narrower than the field), and the popup
  // would open at half the trigger width. Select anchors to its full trigger; match that here.
  const fieldRef = useRef<HTMLDivElement>(null);
  const scale = MULTI_SCALE[controlSize];
  const selected = values
    .map((value) => options.find((option) => option.value === value))
    .filter((option): option is SearchOption => option !== undefined);
  return (
    <div className="min-w-0">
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
        {/* Outer bordered field. The chevron trigger lives OUTSIDE the wrapping chip area so it can
            never wrap onto a near-empty row of its own — as a flex sibling of the chips, the flex-1
            input grew into row 1's free space and pushed the trigger off, leaving a lonely chevron
            and a tall void. Chips + input wrap inside their own flex-1 box; the trigger stays pinned
            and vertically centred. */}
        <div
          ref={fieldRef}
          className={cn(
            FIELD_CONTROL.base,
            CONTROL_MIN_HEIGHT[controlSize],
            CONTROL_TEXT[controlSize],
            scale.pad,
            // Border-box: the tallest child + this vertical padding + the 1px border must stay under
            // the CONTROL_MIN_HEIGHT floor (see MULTI_SCALE), so one row sits at its DS height.
            'flex w-full items-center gap-1 px-2'
          )}
        >
          <Combobox.Chips
            className="flex min-w-0 flex-1 flex-wrap items-center gap-1"
            aria-label={label}
          >
            {selected.map((option) => (
              <Combobox.Chip
                key={option.value}
                // Fixed height per size (not content-sized): a content-sized chip would be driven
                // by the text line-height and drift the row off-scale by a pixel. The height sits
                // under the row floor (border-box), so one row matches a plain control.
                className={cn(
                  'flex items-center gap-1 rounded-badge border border-border bg-surface-raised pl-2 pr-0.5',
                  scale.chip
                )}
              >
                {option.icon}
                <span className="max-w-40 truncate">{option.label}</span>
                <Combobox.ChipRemove
                  aria-label={removeLabel(option.label)}
                  className={cn(
                    'grid shrink-0 place-items-center rounded-badge text-text-muted hover:text-text focus-visible:ring-2 focus-visible:ring-border-focus',
                    scale.remove
                  )}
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
              className={cn(
                // A small min-width lets the input tuck in after the last chip; it still grows to
                // fill the rest of the row, but no longer claims a wide slot that forces a wrap.
                'min-w-16 flex-1 bg-transparent text-inherit placeholder:text-text-muted outline-none',
                scale.input
              )}
            />
          </Combobox.Chips>
          <Combobox.Trigger
            aria-label={label}
            tabIndex={-1}
            aria-hidden="true"
            className={cn('grid shrink-0 place-items-center text-text-muted', scale.trigger)}
          >
            <ChevronDown className="size-4" aria-hidden="true" />
          </Combobox.Trigger>
        </div>
        {/* Float the list through a portal (not in-flow) so it overlays the controls instead of
            pushing them down, and flips above the field when there is no room below — e.g. when the
            field sits at the bottom of the filter drawer. `z-modal` inside a Drawer/Dialog layer,
            `z-dropdown` otherwise, matching Popover. */}
        <Combobox.Portal>
          <Combobox.Positioner
            anchor={fieldRef}
            className={inModal ? 'z-modal' : 'z-dropdown'}
            sideOffset={4}
            align="start"
          >
            <Combobox.Popup
              className={cn(
                'min-w-[var(--anchor-width)] rounded-surface bg-surface-raised p-1 shadow-popover',
                POPUP_ANIMATION
              )}
            >
              <Combobox.Empty className="px-2 text-sm text-text-muted">
                {emptyMessage}
              </Combobox.Empty>
              <Combobox.List className={cn(LIST_MAX_HEIGHT, 'overflow-y-auto overscroll-contain')}>
                {(option: SearchOption) => (
                  <Combobox.Item
                    key={option.value}
                    value={option}
                    className={cn(
                      'relative flex min-h-11 items-center gap-2 rounded-interactive px-2 text-sm data-[highlighted]:bg-surface-hover md:min-h-8',
                      OPTION_HIGHLIGHT
                    )}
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
