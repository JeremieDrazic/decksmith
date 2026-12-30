import { QueryClient } from '@tanstack/react-query';
import { createRouter } from '@tanstack/react-router';
import { setupRouterSsrQueryIntegration } from '@tanstack/react-router-ssr-query';

import { routeTree } from './routeTree.gen';
import { initSentry } from './lib/sentry';

// Runs once at module load. No-op during SSR / dev (see initSentry).
initSentry();

/**
 * Default freshness window shared by every query. Moved here from __root.tsx with the
 * QueryClient (ADR-0035): a query stays fresh for 30s before a background refetch.
 */
const QUERY_STALE_TIME = 30_000;

export function getRouter() {
  // A fresh QueryClient per getRouter() call = one per SSR request, one per browser
  // session. A module- or component-scope singleton would share one cache across all
  // requests, leaking one user's data into another's server response — the integration
  // guide's highest-severity trap (ADR-0035 §1).
  const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: QUERY_STALE_TIME } },
  });

  const router = createRouter({
    routeTree,
    context: { queryClient },
    // Router keeps its own preload SWR cache (30s default); left on, it short-circuits
    // Query's freshness logic during preloading. 0 makes TanStack Query the single
    // freshness authority (ADR-0035 §3).
    defaultPreloadStaleTime: 0,
    scrollRestoration: true,
    // A loader or a guard returns a new object on every navigation, even with the same content.
    // With structural sharing the route hooks hand back the previous one when nothing changed, so
    // a layout does not re-render each time a child route changes its search params.
    defaultStructuralSharing: true,
  });

  // Dehydrate query state on the server, hydrate on the client, stream queries resolved
  // during render, and handle redirect() thrown from queries. It also wraps the tree in
  // QueryClientProvider (wrapQueryClient defaults on), so __root no longer provides it
  // (ADR-0035 §4).
  setupRouterSsrQueryIntegration({ router, queryClient });

  return router;
}
