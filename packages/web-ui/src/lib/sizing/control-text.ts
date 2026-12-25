/**
 * Invariant text size (and inline-SVG size) per control size — the single source of truth
 * for how big the label/value text and unsized icons inside an interactive control are.
 * It pairs with {@link CONTROL_HEIGHT}: one control size means one height AND one text size,
 * so a Select, a searchable combobox and a plain field all read at the same size on a row.
 *
 * `[&_svg:not([class*="size-"])]` sizes only icons that have no explicit `size-*` class, so a
 * caller can still override a specific icon without losing the default for the rest.
 *
 * Use this in a control's size variant (directly, or through {@link FIELD_CONTROL}); never
 * hardcode a `text-xs`/`text-sm` literal on a trigger, input or chip — that is how the
 * multi-select drifted a size larger than every other control (see design-rules.md).
 */
export const CONTROL_TEXT = {
  sm: 'text-xs [&_svg:not([class*="size-"])]:size-3',
  md: 'text-sm [&_svg:not([class*="size-"])]:size-4',
  lg: 'text-sm [&_svg:not([class*="size-"])]:size-5',
} as const;
