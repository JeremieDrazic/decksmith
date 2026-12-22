import { queryOptions } from '@tanstack/react-query';

import type { ApiClient } from '@decksmith/api-client';
import type { CardSearchQuery } from '@decksmith/schema/card/search';

/**
 * Query key factory for card-search queries.
 *
 * The full params object is part of the key, so every distinct combination of
 * query/filters/sort/page is cached independently:
 * `queryClient.invalidateQueries({ queryKey: cardKeys.search(params) })`
 */
export const cardKeys = {
  search: (params: CardSearchQuery) => ['cards', 'search', params] as const,
};

/**
 * Shared card-search query definition (key + fetcher), the single source of truth
 * used by both the route loader (server prefetch via `ensureQueryData`) and the
 * component (`useSuspenseQuery` / `useCardSearch`). Keeping one definition prevents
 * the query-key/fetcher drift a parallel loader-fetch would introduce (ADR-0035 §5).
 *
 * The `ApiClient` is passed in rather than read from React context so the factory
 * works outside React — a loader runs before the component tree exists.
 *
 * @param client - The API client (the loader passes the app singleton; the component passes the context client — the same instance).
 * @param params - Search query, filters, sort and pagination.
 */
export function cardSearchQueryOptions(client: ApiClient, params: CardSearchQuery) {
  return queryOptions({
    queryKey: cardKeys.search(params),
    queryFn: () => client.cards.search(params),
  });
}
