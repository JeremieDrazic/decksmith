import { cva, type VariantProps } from 'class-variance-authority';
import type * as React from 'react';

import { cn } from '../../lib/cn';
import { ICON_IN_CONTROL } from '../../lib/sizing/icon-in-control';
import { CONTROL_SQUARE } from '../../lib/sizing/control-square';
import { CONTROL_TOUCH } from '../../lib/sizing/control-touch';
import { Spinner } from '../Spinner/Spinner';

import '../Button/button-loading.css';

const iconButtonVariants = cva(
  [
    // Layout — square, icon centered, never flex-shrink
    'inline-flex items-center justify-center shrink-0',
    // Shape
    'rounded-interactive border border-transparent',
    // Interaction base
    'select-none cursor-pointer',
    // Positioning context for the absolute loading spinner
    'relative',
    'transition-[transform,box-shadow,background-color,border-color,color,opacity]',
    'duration-fast ease-out',
    // Focus ring
    'outline-none focus-visible:ring-2 focus-visible:ring-border-focus',
    'focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
    'disabled:opacity-disabled disabled:cursor-not-allowed disabled:pointer-events-none',
  ],
  {
    variants: {
      variant: {
        primary: ['bg-accent text-on-accent', 'hover:bg-accent-hover'],
        secondary: [
          'bg-transparent text-accent-text border-accent-border',
          'hover:bg-accent-subtle',
          'active:bg-transparent',
        ],
        ghost: [
          'bg-transparent text-text-muted',
          'hover:bg-accent-subtle hover:text-text',
          'active:text-accent-text',
        ],
        destructive: ['bg-error text-on-error', 'hover:bg-error-hover'],
      },
      size: {
        xs: CONTROL_SQUARE.xs,
        sm: CONTROL_SQUARE.sm,
        md: CONTROL_SQUARE.md,
        lg: CONTROL_SQUARE.lg,
      },
      // Mobile 44px touch-target floor, released at `md` (see CONTROL_TOUCH). Off by default so
      // the button stays at its `size`; turn on for a control that must be tappable on mobile.
      touch: {
        true: CONTROL_TOUCH,
        false: '',
      },
    },
    defaultVariants: {
      variant: 'ghost',
      size: 'md',
      touch: false,
    },
  }
);

export type IconButtonProps = Omit<React.ComponentProps<'button'>, 'aria-label' | 'children'> &
  VariantProps<typeof iconButtonVariants> & {
    /** The icon to render. Should be a single SVG element. */
    icon: React.ReactNode;
    /** Required — the only accessible name (no visible label). */
    'aria-label': string;
    /** Blocks interaction immediately; shows a spinner after 160ms without disabled styling. */
    isLoading?: boolean;
    /**
     * Screen-reader label announced during loading (e.g. "Saving…").
     * Defaults to the button's aria-label if not provided.
     */
    loadingLabel?: string;
  };

/**
 * A square button containing a single icon, with no visible label.
 * Identical variants and sizes to Button; aria-label is required.
 *
 * @example
 * <IconButton icon={<PlusIcon />} aria-label="Add card" onClick={handleAdd} />
 *
 * @example
 * <IconButton
 *   variant="destructive"
 *   icon={<TrashIcon />}
 *   aria-label="Delete deck"
 *   isLoading={isPending}
 *   loadingLabel="Deleting…"
 * />
 */
export function IconButton({
  ref,
  className,
  variant,
  size = 'md',
  touch,
  icon,
  'aria-label': ariaLabel,
  isLoading = false,
  loadingLabel,
  disabled,
  'aria-disabled': ariaDisabled,
  onClick,
  ...props
}: IconButtonProps) {
  return (
    <button
      type="button"
      {...props}
      data-slot="button"
      data-loading={isLoading ? true : undefined}
      ref={ref}
      disabled={disabled}
      onClick={(event) => {
        if (isLoading) {
          event.preventDefault();
          event.stopPropagation();
          return;
        }
        onClick?.(event);
      }}
      aria-disabled={isLoading ? true : ariaDisabled}
      aria-busy={isLoading ? true : undefined}
      aria-label={isLoading && loadingLabel ? loadingLabel : ariaLabel}
      className={cn(
        iconButtonVariants({ variant, size, touch }),
        isLoading ? 'cursor-wait' : undefined,
        className
      )}
    >
      <span
        data-slot="button-content"
        aria-hidden="true"
        className={cn('inline-flex items-center justify-center', ICON_IN_CONTROL[size ?? 'md'])}
      >
        {icon}
      </span>

      {isLoading ? (
        <span
          data-slot="button-loading-indicator"
          className="absolute inset-0 flex items-center justify-center"
          aria-hidden="true"
        >
          <Spinner size={size ?? 'md'} />
        </span>
      ) : null}
    </button>
  );
}
