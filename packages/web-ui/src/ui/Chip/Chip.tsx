import { cva, type VariantProps } from 'class-variance-authority';
import { X } from 'lucide-react';
import * as React from 'react';

import { cn } from '../../lib/cn';
import { CONTROL_TEXT } from '../../lib/sizing/control-text';
import { FIELD_CHIP } from '../../lib/sizing/field-chip';

const chipVariants = cva(
  [
    'inline-flex min-w-0 max-w-full shrink items-center gap-1 pl-2',
    'rounded-badge border whitespace-nowrap leading-none font-body',
  ],
  {
    variants: {
      tone: {
        default: 'border-border bg-surface-raised text-text',
        accent: 'border-accent-border bg-accent-subtle text-accent-text',
      },
      // The size of the field the chip sits in: it takes the field's text, and a height that
      // keeps one row of chips at the field's height (see FIELD_CHIP).
      size: {
        sm: [FIELD_CHIP.sm.chip, CONTROL_TEXT.sm],
        md: [FIELD_CHIP.md.chip, CONTROL_TEXT.md],
        lg: [FIELD_CHIP.lg.chip, CONTROL_TEXT.lg],
      },
    },
    defaultVariants: { tone: 'default', size: 'md' },
  }
);

export type ChipProps = Omit<React.ComponentProps<'span'>, 'children'> &
  VariantProps<typeof chipVariants> & {
    /** The value's label; it truncates to fit, the remove button never does. */
    children: React.ReactNode;
    /** A leading icon (an edition symbol, a mana pip). */
    icon?: React.ReactNode;
    onRemove: () => void;
    /** Accessible name of the remove button ("Remove Creature"). Provide a localised string. */
    removeLabel: string;
    /** Disables the remove button (the field around it is disabled). */
    disabled?: boolean;
  };

/**
 * A **value chip**: one chosen value inside a field (a committed card-type term, a selected
 * edition), removable. Not a user tag on a card or deck (that is `Tag`), not an active filter
 * above the results, not a suggestion under a field.
 *
 * Its `size` is the field's size: the chip adapts down to the field — 24 / 28 / 32px at
 * sm / md / lg — so a row of chips never grows the field past its control height. The remove
 * target is 24px at every size (WCAG 2.5.8).
 *
 * @example
 * <Chip size="sm" tone="accent" onRemove={() => remove('Creature')} removeLabel="Remove Creature">
 *   Creature
 * </Chip>
 */
export function Chip({
  className,
  tone,
  size,
  icon,
  onRemove,
  removeLabel,
  disabled,
  children,
  ...props
}: ChipProps) {
  return (
    <span data-slot="chip" className={cn(chipVariants({ tone, size }), className)} {...props}>
      {icon}
      <span className="min-w-0 truncate">{children}</span>
      <button
        type="button"
        aria-label={removeLabel}
        onClick={onRemove}
        disabled={disabled}
        className={cn(
          // `pointer-events-auto`: a chip may sit over a click-through layer (a multiple choice's
          // trigger); only the remove button catches presses.
          'pointer-events-auto grid size-6 shrink-0 cursor-pointer place-items-center rounded-badge',
          'text-text-muted hover:text-text',
          // Inset: the field's chip row clips anything drawn outside the 24px target.
          // `outline-hidden` keeps an outline forced-colors mode paints, where the ring is dropped.
          'outline-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-border-focus',
          'disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-disabled'
        )}
      >
        <X className="size-3" aria-hidden="true" />
      </button>
    </span>
  );
}
