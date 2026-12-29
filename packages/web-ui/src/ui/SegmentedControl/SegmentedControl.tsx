import { Radio as RadioPrimitive } from '@base-ui/react/radio';
import { RadioGroup as RadioGroupPrimitive } from '@base-ui/react/radio-group';
import { cva } from 'class-variance-authority';
import { useId, type ReactNode } from 'react';

import { cn } from '../../lib/cn';
import { CONTROL_HEIGHT } from '../../lib/sizing/control-height';
import { CONTROL_TEXT } from '../../lib/sizing/control-text';

/** One segment: its value, its visible label, and an optional leading icon. */
export type SegmentedOption<Value extends string> = {
  value: Value;
  label: string;
  icon?: ReactNode;
};

const trackVariants = cva(
  'inline-flex w-fit items-stretch gap-0.5 rounded-interactive border border-border-interactive bg-surface p-0.5',
  {
    variants: {
      size: {
        sm: CONTROL_HEIGHT.sm,
        md: CONTROL_HEIGHT.md,
        lg: CONTROL_HEIGHT.lg,
      },
    },
  }
);

const segmentVariants = cva(
  [
    'inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-interactive whitespace-nowrap select-none',
    'font-display font-medium text-text-muted',
    'transition-[background-color,color] duration-fast ease-out',
    // `outline-hidden` draws a transparent outline that forced-colors mode makes visible, where the
    // ring (a shadow) is dropped; on focus only, so idle segments stay unmarked there.
    'outline-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-border-focus',
    'not-data-[checked]:not-data-[disabled]:hover:text-text',
    // Chosen: not by colour alone — an inset accent border marks it too (WCAG 1.4.1 / 1.4.11).
    'data-[checked]:bg-accent-subtle data-[checked]:text-accent-text data-[checked]:ring-1 data-[checked]:ring-inset data-[checked]:ring-accent-border',
    'data-[disabled]:cursor-not-allowed data-[disabled]:opacity-disabled',
    '[&_svg]:pointer-events-none [&_svg]:shrink-0',
  ],
  {
    variants: {
      size: {
        sm: `px-2 ${CONTROL_TEXT.sm}`,
        md: `px-2.5 ${CONTROL_TEXT.md}`,
        lg: `px-3 ${CONTROL_TEXT.lg}`,
      },
    },
  }
);

export type SegmentedControlProps<Value extends string> = {
  /** The chosen segment. A segmented control always has one. */
  value: Value;
  options: readonly SegmentedOption<Value>[];
  onValueChange: (value: Value) => void;
  /** One `size` is one height and one text size, as for every control on a panel. */
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  /** Extra description, e.g. why the control is disabled. */
  'aria-describedby'?: string;
  className?: string;
} & GroupName;

/** A radio group must be named: by `aria-label`, or by a visible label through `aria-labelledby`. */
type GroupName =
  | { 'aria-label': string; 'aria-labelledby'?: never }
  | { 'aria-labelledby': string; 'aria-label'?: never };

/**
 * A single choice among a few mutually exclusive options, shown side by side as segments of one
 * track (any/all, a result view mode). It is a radio group: the group has the `radiogroup` role,
 * each segment the `radio` role with `aria-checked`, the arrow keys move and select, and only the
 * chosen segment is in the tab order. Use it for 2–4 short options; for more, or for a filter
 * where several can be on at once, use a `Select` or a `ToggleGroup`.
 *
 * Controlled: there is no empty state, so pressing the chosen segment changes nothing.
 *
 * @example
 * <SegmentedControl
 *   aria-label="Match keywords"
 *   value={op}
 *   options={[{ value: 'or', label: 'Any' }, { value: 'and', label: 'All' }]}
 *   onValueChange={setOp}
 * />
 */
export function SegmentedControl<Value extends string>({
  value,
  options,
  onValueChange,
  size = 'md',
  disabled,
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
}: SegmentedControlProps<Value>) {
  const baseId = useId();
  const nameId = `${baseId}-name`;
  // Every name goes through aria-labelledby, which outranks aria-label. Inside a Base UI Field,
  // the Field hands its own label to radios and radio groups, and the popup that hosts this control
  // (a portal) still sits in that Field's context: explicit ids keep "Any"/"All" and the group's
  // name instead of the field's.
  return (
    <>
      {ariaLabel === undefined ? null : (
        <span id={nameId} hidden>
          {ariaLabel}
        </span>
      )}
      <RadioGroupPrimitive<Value>
        data-slot="segmented-control"
        value={value}
        onValueChange={(next) => {
          // Base UI types the value as the generic; still, only commit one of our options.
          const option = options.find((candidate) => candidate.value === next);
          if (option) {
            onValueChange(option.value);
          }
        }}
        disabled={disabled}
        className={cn(trackVariants({ size }), className)}
        aria-labelledby={ariaLabelledBy ?? nameId}
        aria-describedby={ariaDescribedBy}
      >
        {options.map((option, index) => (
          <RadioPrimitive.Root<Value>
            key={option.value}
            value={option.value}
            aria-labelledby={`${baseId}-${String(index)}`}
            // A native button, not Base UI's default span: surfaces that handle drags (the
            // Drawer's swipe-to-dismiss) leave buttons alone, but can swallow a press on a span.
            nativeButton
            render={<button type="button" />}
            data-slot="segmented-control-item"
            className={segmentVariants({ size })}
          >
            {option.icon}
            <span id={`${baseId}-${String(index)}`}>{option.label}</span>
          </RadioPrimitive.Root>
        ))}
      </RadioGroupPrimitive>
    </>
  );
}
