/**
 * Minimum heights for interactive controls that grow with their content — a searchable
 * multi-select whose selected chips wrap to new rows, for instance. The floor mirrors
 * {@link CONTROL_HEIGHT} value-for-value; it is a separate literal map (not derived with
 * `.replace`) because Tailwind v4 scans source text for class names, so the `min-h-*`
 * classes must appear literally to be generated. Keep the two in step by hand.
 */
export const CONTROL_MIN_HEIGHT = {
  xs: 'min-h-6', // 24px
  sm: 'min-h-8', // 32px
  md: 'min-h-9', // 36px
  lg: 'min-h-11', // 44px
} as const;
