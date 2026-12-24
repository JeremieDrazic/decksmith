/**
 * The single control size every `/cards` filter trigger uses, so chip-bearing and plain
 * controls (and the buttons beside them) line up at one height per viewport. This is the
 * panel's one source of truth for density — never inline `wide ? 'sm' : 'lg'` in a picker
 * (DS rule: a panel passes one size; see design-rules.md).
 *
 * The triggers keep their design-system-mapped sizes: `sm` (32px) on desktop, `lg` (44px)
 * on mobile (touch). A chip-bearing control (the edition multi-select, the card-type field)
 * is **not** inflated to fit a chip — it adapts its chips down to sit at the trigger's
 * height (see each control's per-size scale), so every trigger in the panel is the same
 * height and none lands off-scale.
 *
 * @param wide - The seeded viewport shape (from the route), not a live media query.
 */
export function filterControlSize(wide: boolean): 'sm' | 'lg' {
  return wide ? 'sm' : 'lg';
}
