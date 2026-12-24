/**
 * Decides whether a requested page lies past the end of the result set and, if so, which page
 * to send the user to instead. Returns the last page when `page` overflows, or `null` when the
 * page is already in range.
 *
 * A hand-edited `?page=9999` would otherwise render an empty page with only a "clear all"
 * action; this lets the browse page redirect to the last page instead. `pageCount === 0` is a
 * genuine no-results query (nothing to clamp to), so it returns `null` and the empty state shows.
 *
 * @param page - The 1-based page requested in the URL.
 * @param pageCount - The total number of pages for the current result set (0 when empty).
 * @returns The last page to redirect to, or `null` when no redirect is needed.
 */
export function resolvePageOverflow(page: number, pageCount: number): number | null {
  return pageCount >= 1 && page > pageCount ? pageCount : null;
}
