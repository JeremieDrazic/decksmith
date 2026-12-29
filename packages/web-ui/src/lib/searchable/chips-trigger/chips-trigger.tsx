import { Combobox } from '@base-ui/react/combobox';
import { ChevronDown } from 'lucide-react';
import { useId, useRef, type ComponentProps } from 'react';
import { cn } from '../../cn';
import { FIELD_CONTROL } from '../../field-control';
import { FIELD_CHIP } from '../../sizing/field-chip';
import { ICON_INLINE } from '../../sizing/icon-inline';
import { Chip } from '../../../ui/Chip/Chip';
import type { SearchOption } from '../search-option.types';

/** Chips shown before the rest collapse into "+N": one row, so one size stays one height. */
const MAX_VISIBLE_CHIPS = 2;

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
  const visible = selected.slice(0, MAX_VISIBLE_CHIPS);
  const hiddenCount = selected.length - visible.length;

  return (
    <div
      className={cn(
        FIELD_CONTROL.base,
        FIELD_CONTROL.sizes[controlSize],
        FIELD_CHIP[controlSize].pad,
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
          <Chip
            key={option.value}
            size={controlSize}
            icon={option.icon}
            removeLabel={removeLabel(option.label)}
            disabled={disabled}
            onRemove={() => {
              onRemove(option.value);
              // The pressed button is about to unmount: keep focus in the control.
              triggerRef.current?.focus();
            }}
          >
            {option.label}
          </Chip>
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
