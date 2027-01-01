import { measureElement, type Virtualizer } from '@tanstack/react-virtual';

/** Base UI's positioner writes this on the floating element once it has placed it. */
const ANCHOR_WIDTH = '--anchor-width';

/**
 * Measures a row of a virtual list that sits in a floating popup.
 *
 * A popup is as wide as its trigger, and it learns that width from Base UI's positioner, which
 * works after the first commit. Until then the popup is only as wide as its own content, and a
 * label that fits the final width may wrap. The virtualizer measures each row as it mounts, so it
 * would record that wrapped height, then place every row below a second time once the popup has
 * its width. Here a row mounted before the popup is placed keeps its estimate, and its real height
 * comes from the resize observer, which reports after the positioner has run.
 *
 * @param element - The row.
 * @param entry - The resize observer's entry, absent for the measure made as the row mounts.
 * @param instance - The virtualizer.
 * @returns The row's height in pixels.
 */
export function measureFloatingRow<TScroll extends Element | Window, TRow extends Element>(
  element: TRow,
  entry: ResizeObserverEntry | undefined,
  instance: Virtualizer<TScroll, TRow>
): number {
  if (!entry && getComputedStyle(element).getPropertyValue(ANCHOR_WIDTH) === '') {
    return instance.options.estimateSize(instance.indexFromElement(element));
  }
  return measureElement(element, entry, instance);
}
