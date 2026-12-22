import { keepPreviousData, useQuery, type UseQueryResult } from '@tanstack/react-query';

import type { ErrorCode } from '@decksmith/api-client/errors';
import type { CardSearchQuery, CardSearchResponse } from '@decksmith/schema/card/search';

import { useApiClient } from '../../context/context.js';
import { getErrorCode } from '../../lib/get-error-code/get-error-code.js';
import { cardSearchQueryOptions } from './card-search-query-options.js';

type UseCardSearchResult = UseQueryResult<CardSearchResponse> & {
  /** Typed error code from the API, or undefined if the error is not an ApiError. */
  errorCode: ErrorCode | undefined;
};

/**
 * Searches cards and keeps the paginated result in the TanStack Query cache.
 *
 * Client-only variant: runs on every params change (including with no `query` —
 * that browses all cards). While a new page loads, the previous page stays visible
 * (`keepPreviousData`) so paging through results doesn't flash empty. SSR-prefetched
 * routes use the loader + `useSuspenseQuery` pattern instead (ADR-0035); both share
 * the same {@link cardSearchQueryOptions} definition, so their cache entries coincide.
 *
 * @param params - Search query, filters, sort and pagination.
 */
export function useCardSearch(params: CardSearchQuery): UseCardSearchResult {
  const client = useApiClient();

  const query = useQuery({
    ...cardSearchQueryOptions(client, params),
    placeholderData: keepPreviousData,
  });

  return {
    ...query,
    errorCode: getErrorCode(query.error),
  };
}
