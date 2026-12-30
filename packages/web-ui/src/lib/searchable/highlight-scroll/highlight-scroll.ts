/** Why an option became highlighted, as Base UI's Combobox reports it. */
type HighlightReason = 'keyboard' | 'pointer' | 'none';

/**
 * Where a virtualized option list must scroll so the highlighted option is visible, or `null` to
 * leave it. Only the rows near the viewport exist in a virtualized list, so the browser cannot
 * scroll a far option into view by itself:
 * - `none` (highlighted on open, or by a search) → bring it into view;
 * - `keyboard` past an end (wrapping from the last option to the first, Home/End) → jump there;
 * - `keyboard` one step, or `pointer` → the option is already on screen: never scroll under the
 *   pointer, and stepping is followed by the focus logic.
 *
 * @param reason - Why the option became highlighted.
 * @param index - The highlighted option's index in the filtered list.
 * @param count - How many options the filtered list holds.
 * @returns The scroll alignment, or `null` for no scroll.
 */
export function highlightScroll(
  reason: HighlightReason,
  index: number,
  count: number
): 'start' | 'end' | null {
  const isFirst = index === 0;
  const isLast = index === count - 1;
  if (reason === 'none' || (reason === 'keyboard' && (isFirst || isLast))) {
    return isLast ? 'start' : 'end';
  }
  return null;
}
