import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import type { ErrorCode } from '@decksmith/api-client/errors';
import type { CardSetsResponse } from '@decksmith/schema/card/sets';

import { useApiClient } from '../../context/context.js';
import { getErrorCode } from '../../lib/get-error-code/get-error-code.js';

/**
 * Query key for the sets list. Shares the `['cards', …]` root with the other card
 * keys, so a broad `invalidateQueries({ queryKey: ['cards'] })` reaches it too.
 */
export const cardSetsKeys = {
  all: () => ['cards', 'sets'] as const,
};

/**
 * How long the sets list stays fresh client-side. It only changes when the daily
 * Scryfall sync runs, so an hour avoids refetching as the user opens the filter
 * repeatedly. A fetch after that is a revalidation: the API answers `304` with no body
 * when the list has not changed.
 */
const SETS_STALE_TIME_MS = 60 * 60 * 1000;

type UseCardSetsResult = UseQueryResult<CardSetsResponse> & {
  /** Typed error code from the API, or undefined if the error is not an ApiError. */
  errorCode: ErrorCode | undefined;
};

/**
 * Lists the MTG sets for the set/edition filter — a small, rarely-changing list,
 * fetched once and cached (see {@link SETS_STALE_TIME_MS}).
 *
 * A pure data hook with no params; the caller renders loading / empty / error from
 * the returned state. The list drives a client-side-filtered select, so there is no
 * pagination and no SSR prefetch (unlike card search).
 */
export function useCardSets(): UseCardSetsResult {
  const client = useApiClient();

  const result = useQuery({
    queryKey: cardSetsKeys.all(),
    queryFn: () => client.cards.getSets(),
    staleTime: SETS_STALE_TIME_MS,
  });

  return {
    ...result,
    errorCode: getErrorCode(result.error),
  };
}
