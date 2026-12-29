import { CONTROL_HEIGHT } from './sizing/control-height';
import { CONTROL_TEXT } from './sizing/control-text';

/** Shared visual contract for text, selection and numeric field boundaries. */
export const FIELD_CONTROL = {
  base: [
    'min-w-0 rounded-interactive border border-border-interactive bg-surface text-text',
    'transition-[border-color,box-shadow] duration-fast outline-none',
    'focus-visible:border-border-focus focus-visible:ring-2 focus-visible:ring-border-focus focus-visible:ring-offset-0',
    '[&:has(input:focus-visible)]:border-border-focus [&:has(input:focus-visible)]:ring-2 [&:has(input:focus-visible)]:ring-border-focus',
    '[&:has(button:focus-visible)]:border-border-focus [&:has(button:focus-visible)]:ring-2 [&:has(button:focus-visible)]:ring-border-focus',
    'data-[popup-open]:border-border-focus [&:has(input[aria-expanded=true])]:border-border-focus',
    'disabled:cursor-not-allowed disabled:opacity-disabled',
    '[&:has(input:disabled)]:cursor-not-allowed [&:has(input:disabled)]:opacity-disabled',
    'aria-invalid:border-error aria-invalid:ring-2 aria-invalid:ring-error/20',
    '[&:has([aria-invalid=true])]:border-error! [&:has([aria-invalid=true])]:ring-2! [&:has([aria-invalid=true])]:ring-error/20!',
    // Focus stays visible on an invalid control (WCAG 2.4.7): the border keeps the error colour,
    // the faint error ring turns into the opaque focus ring. These selectors are more specific
    // than the invalid ones above, so they win over their !important at rest.
    'aria-invalid:focus-visible:ring-border-focus',
    '[&:has([aria-invalid=true]):focus-visible]:ring-border-focus! [&:has([aria-invalid=true]):has(:focus-visible)]:ring-border-focus!',
  ],
  sizes: {
    sm: [CONTROL_HEIGHT.sm, CONTROL_TEXT.sm],
    md: [CONTROL_HEIGHT.md, CONTROL_TEXT.md],
    lg: [CONTROL_HEIGHT.lg, CONTROL_TEXT.lg],
  },
} as const;
