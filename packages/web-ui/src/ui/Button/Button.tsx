import { cva, type VariantProps } from 'class-variance-authority';
import type * as React from 'react';

import { cn } from '../../lib/cn';
import { CONTROL_HEIGHT } from '../../lib/sizing/control-height';
import { CONTROL_TOUCH } from '../../lib/sizing/control-touch';
import { ICON_INLINE } from '../../lib/sizing/icon-inline';
import { Spinner } from '../Spinner/Spinner';
import type { SpinnerSize } from '../Spinner/spinner.types';

import './button-loading.css';

const LOADING_ICON_SIZE = {
  xs: 'xs',
  sm: 'sm',
  md: 'sm',
  lg: 'md',
} as const satisfies Record<keyof typeof CONTROL_HEIGHT, SpinnerSize>;

/**
 * CVA variants factory — exported so consumers can apply button styles to
 * arbitrary elements (e.g. <a className={buttonVariants({ variant: 'primary' })} href="…">)
 * without needing an asChild slot.
 */
export const buttonVariants = cva(
  [
    // Layout
    'inline-flex items-center justify-center whitespace-nowrap',
    // Shape
    'rounded-interactive border border-transparent',
    // Typography
    'font-display font-semibold',
    // Interaction base
    'select-none cursor-pointer',
    // Positioning context for the absolute loading spinner
    'relative',
    // Explicit property list — avoids animating layout/paint properties unintentionally
    'transition-[transform,box-shadow,background-color,border-color,color,opacity]',
    'duration-fast ease-out',
    // Focus ring — border-focus token flips amber (dark) / violet (light)
    'outline-none focus-visible:ring-2 focus-visible:ring-border-focus',
    'focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
    // pointer-events-none prevents hover styles from firing while disabled
    'disabled:opacity-disabled disabled:cursor-not-allowed disabled:pointer-events-none',
    // Press effect — snaps down 1px on active, instant timing for tactile feel
    'active:translate-y-px active:duration-instant',
  ],
  {
    variants: {
      variant: {
        primary: ['bg-accent text-on-accent', 'hover:bg-accent-hover hover:shadow-accent'],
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
        destructive: [
          'bg-error-subtle text-error-text border-error',
          'hover:bg-error hover:text-on-error',
        ],
      },
      size: {
        xs: `${CONTROL_HEIGHT.xs} px-2 text-xs`,
        sm: `${CONTROL_HEIGHT.sm} px-3 text-xs`,
        md: `${CONTROL_HEIGHT.md} px-4 text-sm`,
        lg: `${CONTROL_HEIGHT.lg} px-6 text-base`,
      },
      // Mobile 44px touch-target floor, released at `md` (see CONTROL_TOUCH). Off by default so
      // the button sits at its `size`; turn on for a control that must be tappable on mobile.
      touch: {
        true: CONTROL_TOUCH,
        false: '',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
      touch: false,
    },
  }
);

export type ButtonProps = React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    /** Blocks interaction immediately; shows a spinner after 160ms without disabled styling. */
    isLoading?: boolean;
    /**
     * Screen-reader label announced during loading (e.g. "Saving…").
     * Overrides the button's visible label in the accessibility tree.
     * Provide a localised string — this prop is intentionally not defaulted.
     */
    loadingLabel?: string;
    /** Icon rendered before the label. Hidden (not removed) during loading. */
    startIcon?: React.ReactNode;
    /** Icon rendered after the label. Hidden (not removed) during loading. */
    endIcon?: React.ReactNode;
  };

/**
 * Primary interactive element. Supports four semantic variants, three sizes,
 * and controlled loading/disabled states.
 *
 * @example
 * <Button variant="primary" startIcon={<PlusIcon />} onClick={handleSave}>
 *   Save deck
 * </Button>
 *
 * @example
 * <Button variant="destructive" isLoading={isPending} loadingLabel="Deleting…">
 *   Delete deck
 * </Button>
 */
export function Button({
  ref,
  className,
  variant,
  size,
  touch,
  isLoading = false,
  loadingLabel,
  startIcon,
  endIcon,
  disabled,
  children,
  'aria-label': ariaLabel,
  'aria-disabled': ariaDisabled,
  onClick,
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      data-slot="button"
      {...props}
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
        buttonVariants({ variant, size, touch }),
        isLoading ? 'cursor-wait' : undefined,
        className
      )}
    >
      {/* Opacity preserves the original accessible name when no loadingLabel is provided. */}
      <span
        data-slot="button-content"
        aria-hidden={isLoading && loadingLabel ? true : undefined}
        className="inline-flex items-center gap-2"
      >
        {startIcon ? (
          <span className={cn('shrink-0', ICON_INLINE[size ?? 'md'])} aria-hidden="true">
            {startIcon}
          </span>
        ) : null}
        {children}
        {endIcon ? (
          <span className={cn('shrink-0', ICON_INLINE[size ?? 'md'])} aria-hidden="true">
            {endIcon}
          </span>
        ) : null}
      </span>

      {isLoading ? (
        <span
          data-slot="button-loading-indicator"
          className="absolute inset-0 flex items-center justify-center"
          aria-hidden="true"
        >
          <Spinner size={LOADING_ICON_SIZE[size ?? 'md']} />
        </span>
      ) : null}
    </button>
  );
}
