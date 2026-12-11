import { keepPreviousData, useQuery, type UseQueryResult } from '@tanstack/react-query';

import type { ErrorCode } from '@decksmith/api-client/errors';
import type { CardAutocompleteResponse } from '@decksmith/schema/card/autocomplete';

import { useApiClient } from '../../context/context.js';
import { getErrorCode } from '../../lib/get-error-code/get-error-code.js';

/** Minimum query length — mirrors `CardAutocompleteQuerySchema`'s `min(3)` so the
 * hook never fires a request the API would reject with a 400. */
const MIN_QUERY_LENGTH = 3;

/**
 * Query key factory for card-autocomplete queries. Shares the `['cards', …]` root
 * with {@link cardKeys} so a broad `invalidateQueries({ queryKey: ['cards'] })`
 * still reaches autocomplete entries.
 */
export const autocompleteKeys = {
  all: (query: string) => ['cards', 'autocomplete', query] as const,
};

type UseAutocompleteResult = UseQueryResult<CardAutocompleteResponse, Error> & {
  /** Typed error code from the API, or undefined if the error is not an ApiError. */
  errorCode: ErrorCode | undefined;
};

/**
 * Type-ahead card-name autocomplete for the header spotlight.
 *
 * A pure data hook: it reacts to whatever `query` it is given and does **not**
 * debounce — typing cadence is a UI concern owned by the caller (e.g. a debounced
 * input feeding this hook). Below {@link MIN_QUERY_LENGTH} characters the query is
 * disabled, so no request fires and no error is raised. While the next suggestions
 * load, the previous ones stay visible (`keepPreviousData`) to avoid a flickering
 * dropdown.
 *
 * @param query - The (already-debounced) prefix to complete.
 */
export function useAutocomplete(query: string): UseAutocompleteResult {
  const client = useApiClient();
  const trimmed = query.trim();

  const result = useQuery<CardAutocompleteResponse, Error>({
    queryKey: autocompleteKeys.all(trimmed),
    queryFn: () => client.cards.autocomplete(trimmed),
    enabled: trimmed.length >= MIN_QUERY_LENGTH,
    placeholderData: keepPreviousData,
  });

  return {
    ...result,
    errorCode: getErrorCode(result.error),
  };
}
