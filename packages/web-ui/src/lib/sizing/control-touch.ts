/**
 * The mobile touch-target floor for an interactive control: at least 44×44px (WCAG 2.5.8)
 * on pointer-coarse mobile widths, released at `md` and up so the control falls back to its
 * own `size` on the desktop (where a precise pointer makes the smaller control fine).
 *
 * This is the single source of truth for that floor — the shared value behind the `touch`
 * variant of Button, IconButton and Toggle, so the breakpoint and the 44px minimum live in
 * one place instead of being retyped per control. `h-11`/`w-11` = 44px on Tailwind's scale.
 * It is a *minimum*: a control with a fixed square size (e.g. a mana-pip toggle) that already
 * meets 44px on mobile does not need it.
 */
export const CONTROL_TOUCH = 'min-h-11 min-w-11 md:min-h-0 md:min-w-0';
