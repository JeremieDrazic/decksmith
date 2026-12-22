import { CONTROL_HEIGHT } from './sizing/control-height';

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
  ],
  sizes: {
    sm: [CONTROL_HEIGHT.sm, 'text-xs [&_svg:not([class*="size-"])]:size-3'],
    md: [CONTROL_HEIGHT.md, 'text-sm [&_svg:not([class*="size-"])]:size-4'],
    lg: [CONTROL_HEIGHT.lg, 'text-sm [&_svg:not([class*="size-"])]:size-5'],
  },
} as const;
