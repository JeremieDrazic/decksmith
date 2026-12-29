/**
 * The chip row inside a field that grows with its chips (a multi-term input, a multiple choice):
 * per control size, the row's vertical padding, the chip height and the inline input height. The
 * chips adapt **down** to the control, never the reverse: chip + padding + the 1px border stays
 * within the control's height (border-box), so a single row sits at the DS height and only extra
 * rows grow it. Every remove target inside a chip is 24px (WCAG 2.5.8 AA), whatever the size.
 *
 * Literal maps (not interpolated) because Tailwind v4 scans source text for class names. Owned by
 * the primitives — `InputGroup growable` and `Chip` — never applied by an app.
 */
export const FIELD_CHIP = {
  // 24 + 4 (py-0.5) + 2 (border) = 30 ≤ 32.
  sm: { pad: 'py-0.5', chip: 'h-6', input: '[&>[data-slot=input-group-control]]:h-6' },
  // 28 + 4 + 2 = 34 ≤ 36.
  md: { pad: 'py-0.5', chip: 'h-7', input: '[&>[data-slot=input-group-control]]:h-7' },
  // 32 + 8 (py-1) + 2 = 42 ≤ 44.
  lg: { pad: 'py-1', chip: 'h-8', input: '[&>[data-slot=input-group-control]]:h-8' },
} as const;
