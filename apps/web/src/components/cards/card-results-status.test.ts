import { describe, expect, it } from 'vitest';

import { getCardResultsStatus } from './card-results-status';

const base = {
  isPending: false,
  isError: false,
  isPlaceholderData: false,
  total: 128,
  resultsOnPage: 20,
  page: 2,
  pageCount: 7,
} as const;

describe('getCardResultsStatus', () => {
  it('includes the page position when there is more than one page', () => {
    expect(getCardResultsStatus(base)).toEqual({
      key: 'cardBrowser.resultCountWithPage',
      params: { count: 128, page: 2, pageCount: 7 },
    });
  });

  it('omits the page position on a single page', () => {
    expect(getCardResultsStatus({ ...base, page: 1, pageCount: 1, total: 12 })).toEqual({
      key: 'cardBrowser.resultCount',
      params: { count: 12 },
    });
  });

  it('reports loading before any data', () => {
    expect(getCardResultsStatus({ ...base, isPending: true, total: undefined })).toEqual({
      key: 'cardBrowser.loading',
    });
  });

  it('reports loading while showing a previous query (placeholder), not the stale count', () => {
    // New criteria in flight: page already reset to 1, but total/pageCount are the old query's.
    expect(
      getCardResultsStatus({ ...base, isPlaceholderData: true, page: 1, total: 128, pageCount: 7 })
    ).toEqual({ key: 'cardBrowser.loading' });
  });

  it('reports the empty state when no cards match', () => {
    expect(
      getCardResultsStatus({ ...base, total: 0, resultsOnPage: 0, page: 1, pageCount: 0 })
    ).toEqual({ key: 'cardBrowser.noResults' });
  });

  it('reports the empty state on a page past the last one', () => {
    expect(
      getCardResultsStatus({ ...base, total: 128, resultsOnPage: 0, page: 9, pageCount: 7 })
    ).toEqual({ key: 'cardBrowser.noResults' });
  });

  it('stays silent on error, letting the error state own the announcement', () => {
    expect(getCardResultsStatus({ ...base, isError: true })).toBeNull();
  });

  it('stays silent while data is absent but not pending', () => {
    expect(
      getCardResultsStatus({ ...base, total: undefined, resultsOnPage: undefined })
    ).toBeNull();
  });
});
