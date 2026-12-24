import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '../../lib/cn';

const badgeVariants = cva(
  'inline-flex w-fit items-center whitespace-nowrap leading-none rounded-badge',
  {
    // One class per concern per variant (never two conflicting `font-*`/`bg-*`), so the result
    // never depends on Tailwind's generated-CSS order — which is why the old call-site overrides
    // (`font-body` fighting the base `font-mono`) were fragile. `tone` only colours `status`;
    // `value` and `count` are self-coloured (the compounds below emit no tone class for them).
    variants: {
      variant: {
        // The default: a bordered mono status chip (unchanged from before this prop existed).
        status: 'gap-1.5 border font-mono font-semibold',
        // A readable selected-value label (body font, no border) — e.g. the current sort.
        value: 'gap-1.5 border-0 font-body font-medium',
        // A compact numeric count pip (solid accent) — e.g. an active-filter count on a trigger.
        // A circle for one digit, growing into a pill for more (min-width + padding, see sizes).
        // The caller owns any positioning (absolute corner, ring); this is only its look.
        count: 'justify-center border-0 font-mono font-semibold',
      },
      tone: { default: '', accent: '', success: '', warning: '', error: '', info: '' },
      size: {
        sm: 'text-[10px] [&_svg:not([class*="size-"])]:size-3',
        md: 'text-xs [&_svg:not([class*="size-"])]:size-3.5',
      },
    },
    compoundVariants: [
      // status: `tone` drives the colours.
      {
        variant: 'status',
        tone: 'default',
        class: 'bg-surface-raised text-text-muted border-border',
      },
      {
        variant: 'status',
        tone: 'accent',
        class: 'bg-accent-subtle text-accent-text border-accent-border',
      },
      {
        variant: 'status',
        tone: 'success',
        class: 'bg-success-subtle text-success-text border-transparent',
      },
      {
        variant: 'status',
        tone: 'warning',
        class: 'bg-warning-subtle text-warning-text border-transparent',
      },
      {
        variant: 'status',
        tone: 'error',
        class: 'bg-error-subtle text-error-text border-transparent',
      },
      {
        variant: 'status',
        tone: 'info',
        class: 'bg-info-subtle text-info-text border-transparent',
      },
      // value / count: fixed colours, tone ignored.
      { variant: 'value', class: 'bg-surface-raised text-text' },
      { variant: 'count', class: 'bg-accent text-on-accent' },
      // status / value share a height + horizontal padding; count is a square pip.
      { variant: ['status', 'value'], size: 'sm', class: 'h-5 px-2' },
      { variant: ['status', 'value'], size: 'md', class: 'h-6 px-2.5' },
      { variant: 'count', size: 'sm', class: 'h-4 min-w-4 px-1' },
      { variant: 'count', size: 'md', class: 'h-5 min-w-5 px-1' },
    ],
    defaultVariants: {
      variant: 'status',
      tone: 'default',
      size: 'md',
    },
  }
);

export type BadgeProps = React.ComponentProps<'span'> &
  VariantProps<typeof badgeVariants> & {
    /** Leading status dot — same colour as the text. Ignored by the `count` variant (a pip). */
    dot?: boolean;
  };

/**
 * Compact read-only label for system status, counts, and metadata.
 * For MTG color identity use ColorIdentity. For user-created labels use Tag.
 *
 * `variant` picks the shape: `status` (default — a bordered mono status chip, coloured by
 * `tone`; `tone` applies only here), `value` (a readable body-font label for a current
 * selection), or `count` (a solid accent numeric pip — a circle for one digit, growing into a
 * pill for more; position it from the call site). The pip is decorative, so give the control it
 * sits on an accessible name that includes the count.
 *
 * @example
 * <Badge tone="success" dot>Synced</Badge>
 * <Badge variant="value">Newest</Badge>
 * <Badge variant="count" size="sm" aria-hidden>3</Badge>
 */
export function Badge({ className, variant, tone, size, dot, children, ...props }: BadgeProps) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant, tone, size }), className)}
      {...props}
    >
      {dot && variant !== 'count' ? (
        <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />
      ) : null}
      {children}
    </span>
  );
}
