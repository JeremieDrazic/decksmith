import { Combobox } from '@base-ui/react/combobox';
import { ChevronDown, X } from 'lucide-react';
import { useId, useRef, type ComponentProps } from 'react';
import { cn } from '../../cn';
import { FIELD_CONTROL } from '../../field-control';
import { ICON_INLINE } from '../../sizing/icon-inline';
import type { SearchOption } from '../search-option.types';

/** Chips shown before the rest collapse into "+N": one row, so one size stays one height. */
const MAX_VISIBLE_CHIPS = 2;

/**
 * Per-size chip scale. The chips adapt down to the control, never the reverse: chip height +
 * vertical padding + border stays under the control's height (border-box). Every remove target is
 * 24px (WCAG 2.5.8): the box underneath is a target too, so the spacing exception cannot apply.
 */
const CHIP_SCALE = {
  // sm: 24 + 4 (py-0.5) + 2 (border) = 30 ≤ 32.
  sm: { pad: 'py-0.5', chip: 'h-6', remove: 'size-6' },
  // md: 28 + 4 + 2 = 34 ≤ 36.
  md: { pad: 'py-0.5', chip: 'h-7', remove: 'size-6' },
  // lg: 32 + 8 (py-1) + 2 = 42 ≤ 44.
  lg: { pad: 'py-1', chip: 'h-8', remove: 'size-6' },
} as const;

type ChipsTriggerProps = {
  id: string;
  /** Names the trigger: the choice. */
  label: string;
  controlSize: keyof typeof FIELD_CONTROL.sizes;
  /** The selected options, in selection order. */
  selected: SearchOption[];
  /** Shown, muted, while nothing is selected ("All editions"). */
  placeholder: string;
  /** Accessible name of a chip's remove button, from the option's label. */
  removeLabel: (label: string) => string;
  onRemove: (value: string) => void;
  invalid?: boolean;
  disabled?: boolean;
  describedBy?: string;
  onKeyDown?: ComponentProps<typeof Combobox.Trigger>['onKeyDown'];
};

/**
 * The closed state of a searchable multiple choice: a field-sized box holding one removable chip per
 * selected option (the first {@link MAX_VISIBLE_CHIPS}, then "+N") on a single row that never wraps
 * (chips truncate their label to fit), and a chevron. One `size` stays one height. It must render
 * inside a Base UI `Combobox.Root`.
 *
 * A button cannot contain buttons, so the chips are not inside the trigger: the trigger is a
 * transparent button stretched over the whole box, and the chips sit above it as its siblings. A
 * press anywhere but a remove button reaches the trigger and opens the popup; Tab moves from the
 * trigger to each remove button. The trigger's accessible description lists every selected label
 * (the "+N" is decorative), so a screen reader hears "Edition, combobox, Foundations, Bloomburrow".
 */
export function ChipsTrigger({
  id,
  label,
  controlSize,
  selected,
  placeholder,
  removeLabel,
  onRemove,
  invalid,
  disabled,
  describedBy,
  onKeyDown,
}: ChipsTriggerProps) {
  const valueId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const scale = CHIP_SCALE[controlSize];
  const visible = selected.slice(0, MAX_VISIBLE_CHIPS);
  const hiddenCount = selected.length - visible.length;

  return (
    <div
      className={cn(
        FIELD_CONTROL.base,
        FIELD_CONTROL.sizes[controlSize],
        scale.pad,
        'group relative flex w-full items-center gap-2 pr-3',
        selected.length > 0 ? 'pl-1' : 'pl-3',
        // The trigger is a child here, so the open and disabled looks are read from it.
        '[&:has([data-popup-open])]:border-border-focus',
        '[&:has(button:disabled)]:cursor-not-allowed [&:has(button:disabled)]:opacity-disabled'
      )}
    >
      <Combobox.Trigger
        ref={triggerRef}
        id={id}
        aria-label={label}
        aria-invalid={invalid ? true : undefined}
        aria-describedby={describedBy ? `${valueId} ${describedBy}` : valueId}
        onKeyDown={onKeyDown}
        // The visible focus ring is on the box (FIELD_CONTROL); `outline-hidden` keeps a focus
        // outline that forced-colors mode paints, where that ring (a shadow) is dropped.
        className="absolute inset-0 cursor-default rounded-interactive outline-none focus-visible:outline-hidden disabled:cursor-not-allowed"
      >
        <span id={valueId} className="sr-only">
          {selected.length > 0 ? selected.map((option) => option.label).join(', ') : placeholder}
        </span>
      </Combobox.Trigger>
      {/* Presses fall through to the trigger, except on the remove buttons. */}
      <div className="pointer-events-none relative flex min-w-0 flex-1 items-center gap-1 overflow-hidden">
        {selected.length === 0 ? (
          <span className="min-w-0 truncate text-text-muted">{placeholder}</span>
        ) : null}
        {visible.map((option) => (
          <span
            key={option.value}
            className={cn(
              'flex min-w-0 shrink items-center gap-1 rounded-badge border border-border bg-surface-raised pl-2 pr-0.5',
              scale.chip
            )}
          >
            {option.icon}
            <span className="min-w-0 truncate">{option.label}</span>
            <button
              type="button"
              aria-label={removeLabel(option.label)}
              disabled={disabled}
              onClick={() => {
                onRemove(option.value);
                // The pressed button is about to unmount: keep focus in the control.
                triggerRef.current?.focus();
              }}
              className={cn(
                'pointer-events-auto grid shrink-0 cursor-pointer place-items-center rounded-badge text-text-muted outline-none hover:text-text focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-border-focus disabled:pointer-events-none',
                scale.remove
              )}
            >
              <X className="size-3" aria-hidden="true" />
            </button>
          </span>
        ))}
        {hiddenCount > 0 ? (
          <span aria-hidden="true" className="shrink-0 px-1 text-text-muted">
            +{hiddenCount}
          </span>
        ) : null}
      </div>
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none relative flex shrink-0 text-text-muted transition-transform duration-fast group-has-[[data-popup-open]]:rotate-180',
          ICON_INLINE[controlSize]
        )}
      >
        <ChevronDown />
      </span>
    </div>
  );
}
