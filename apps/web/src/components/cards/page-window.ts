/** A rendered pagination item: a page number, or a gap standing for hidden pages. */
export type PageWindowItem = number | 'ellipsis';

/** Below this page count every page is shown; at or above it, the window collapses. */
const MAX_FULL_RUN = 7;

/**
 * Builds a compact pagination window. The card dataset is thousands of pages, so a
 * button per page is infeasible: this always keeps the first page, the last page,
 * and the current page with one neighbour on each side, inserting an `'ellipsis'`
 * marker wherever pages are hidden between the kept ones.
 *
 * @param page - The current 1-based page (clamped into `[1, pageCount]`).
 * @param pageCount - Total number of pages (coerced to at least 1).
 * @returns Ordered items to render — page numbers and `'ellipsis'` gaps.
 *
 * @example
 * getPageWindow(1, 3)   // [1, 2, 3]
 * getPageWindow(5, 20)  // [1, 'ellipsis', 4, 5, 6, 'ellipsis', 20]
 */
export function getPageWindow(page: number, pageCount: number): PageWindowItem[] {
  const total = Math.max(1, Math.trunc(pageCount));
  const current = Math.min(Math.max(1, Math.trunc(page)), total);

  if (total <= MAX_FULL_RUN) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const kept = new Set<number>([1, total, current - 1, current, current + 1]);
  const pages = [...kept].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);

  const items: PageWindowItem[] = [];
  let previous = 0;
  for (const value of pages) {
    if (value - previous > 1) {
      items.push('ellipsis');
    }
    items.push(value);
    previous = value;
  }
  return items;
}
