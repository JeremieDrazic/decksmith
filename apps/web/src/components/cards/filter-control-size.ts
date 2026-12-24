/**
 * The single control size every `/cards` filter trigger uses, so chip-bearing and plain
 * controls (and the buttons beside them) line up at one height per viewport. This is the
 * panel's one source of truth for density — never inline `wide ? 'sm' : 'lg'` in a picker
 * (DS rule: a panel passes one size; see design-rules.md).
 *
 * Desktop is `md` (36px) rather than `sm` (32px): a chip-bearing control (the edition
 * multi-select, the card-type field) needs ≥36px to seat a chip with a 24px remove target
 * (WCAG 2.5.8), so 36 is the shared floor. Mobile is `lg` (44px) for touch.
 *
 * @param wide - The seeded viewport shape (from the route), not a live media query.
 */
export function filterControlSize(wide: boolean): 'md' | 'lg' {
  return wide ? 'md' : 'lg';
}
