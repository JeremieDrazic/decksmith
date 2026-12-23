/** The translation keys this status can resolve to (narrowed so the caller's typed `t`
 * accepts `key` directly, instead of a loose `string`). */
type CardResultsStatusKey =
  | 'cardBrowser.loading'
  | 'cardBrowser.noResults'
  | 'cardBrowser.resultCount'
  | 'cardBrowser.resultCountWithPage';

/**
 * An i18n descriptor for the `/cards` results status line: a translation key and its
 * interpolation params. The caller applies `t`, so this stays a pure function (no i18next
 * import, trivially testable). `null` means the status line renders empty — used for the
 * error state, which owns its own `role="alert"` and must not double-announce here.
 */
type CardResultsStatus = {
  key: CardResultsStatusKey;
  params?: { count: number; page?: number; pageCount?: number };
} | null;

/**
 * Derive the assistive-tech status for the results region. The page position is included
 * only when there is more than one page, so a single-page result is not cluttered with
 * "page 1 of 1" — and, because the status is a polite live region, a page change re-announces
 * the new position (which pagination alone, via `aria-current`, does not).
 *
 * While a refetch for new criteria is in flight the query holds the previous result
 * (`keepPreviousData`), so `isPlaceholderData` reports "loading" rather than announcing the
 * stale count/page of data that no longer matches the URL (WCAG 4.1.3). A background refetch
 * of the same criteria is not placeholder data, so it keeps the accurate count silently.
 *
 * @param input.isPending - First load, no data yet.
 * @param input.isError - The query failed (the error state announces itself).
 * @param input.isPlaceholderData - The shown data is a previous query's, kept during a refetch.
 * @param input.total - Total matching cards across all pages.
 * @param input.resultsOnPage - Cards rendered on the current page (0 ⇒ empty result).
 * @param input.page - Current 1-based page.
 * @param input.pageCount - Total number of pages.
 * @returns A translation descriptor, or `null` to leave the status empty.
 */
export function getCardResultsStatus(input: {
  isPending: boolean;
  isError: boolean;
  isPlaceholderData: boolean;
  total: number | undefined;
  resultsOnPage: number | undefined;
  page: number;
  pageCount: number;
}): CardResultsStatus {
  const { isPending, isError, isPlaceholderData, total, resultsOnPage, page, pageCount } = input;

  if (isPending || isPlaceholderData) {
    return { key: 'cardBrowser.loading' };
  }
  if (isError || total === undefined || resultsOnPage === undefined) {
    return null;
  }
  if (resultsOnPage === 0) {
    return { key: 'cardBrowser.noResults' };
  }
  if (pageCount > 1) {
    return { key: 'cardBrowser.resultCountWithPage', params: { count: total, page, pageCount } };
  }
  return { key: 'cardBrowser.resultCount', params: { count: total } };
}
