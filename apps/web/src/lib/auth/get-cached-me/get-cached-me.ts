import type { QueryClient } from '@tanstack/react-query';

/** The cache key of the signed-in user, for the route guard only. */
const ME_KEY = ['auth', 'guard', 'me'] as const;

/**
 * How long the guard trusts a user it has checked: a filter change is a navigation, and it must not
 * wait on a server round trip each time. The API still checks the session on every call, so a
 * session that ends meanwhile is caught by the next request; this only routes the UI.
 */
const GUARD_TTL_MS = 60_000;

/**
 * Returns the signed-in user for a route guard, checking with the server at most once a minute.
 * Only a signed-in user is cached: "signed out" is always asked again, so signing in is seen at
 * once. Sign-out clears the whole query cache (`useLogout`), the user included. On the server, each
 * request has its own QueryClient (ADR-0035), so SSR always checks.
 *
 * @param queryClient - The router's QueryClient.
 * @param fetchMe - Asks the server for the current user (`$getMe`), or null when signed out.
 * @returns The user, or null when signed out.
 */
export async function getCachedMe<User>(
  queryClient: QueryClient,
  fetchMe: () => Promise<User | null>
): Promise<User | null> {
  const user = await queryClient.query({
    queryKey: ME_KEY,
    queryFn: fetchMe,
    staleTime: (query) => (query.state.data ? GUARD_TTL_MS : 0),
  });
  if (!user) queryClient.removeQueries({ queryKey: ME_KEY });
  return user;
}
