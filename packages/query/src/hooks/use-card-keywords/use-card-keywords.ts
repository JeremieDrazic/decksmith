import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import type { ErrorCode } from '@decksmith/api-client/errors';
import type { CardKeywordsResponse } from '@decksmith/schema/card/keywords';

import { useApiClient } from '../../context/context.js';
import { getErrorCode } from '../../lib/get-error-code/get-error-code.js';

/**
 * Query key for the keywords list. Shares the `['cards', …]` root with the other card
 * keys, so a broad `invalidateQueries({ queryKey: ['cards'] })` reaches it too.
 */
export const cardKeywordsKeys = {
  all: () => ['cards', 'keywords'] as const,
};

/**
 * How long the keywords list stays fresh client-side. It only changes when the daily
 * Scryfall sync runs, so an hour avoids refetching as the user opens the filter
 * repeatedly (the endpoint is HTTP-cached for the same reason).
 */
const KEYWORDS_STALE_TIME_MS = 60 * 60 * 1000;

type UseCardKeywordsResult = UseQueryResult<CardKeywordsResponse> & {
  /** Typed error code from the API, or undefined if the error is not an ApiError. */
  errorCode: ErrorCode | undefined;
};

/**
 * Lists the keyword abilities for the keyword filter — a small, rarely-changing list,
 * fetched once and cached (see {@link KEYWORDS_STALE_TIME_MS}).
 *
 * A pure data hook with no params; the caller renders loading / empty / error from the
 * returned state. The list drives a client-side-filtered select, so there is no
 * pagination and no SSR prefetch (unlike card search).
 */
export function useCardKeywords(): UseCardKeywordsResult {
  const client = useApiClient();

  const result = useQuery({
    queryKey: cardKeywordsKeys.all(),
    queryFn: () => client.cards.getKeywords(),
    staleTime: KEYWORDS_STALE_TIME_MS,
  });

  return {
    ...result,
    errorCode: getErrorCode(result.error),
  };
}
