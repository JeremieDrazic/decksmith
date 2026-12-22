# ADR-0035: SSR Data-Fetching — TanStack Query in Router Context

**Last Updated:** 2026-12-22  
**Status:** Active  
**Context:** Decksmith

---

## Context

`apps/web` runs on TanStack Start (SSR + SPA hybrid, ADR-0016). Today the TanStack Query
`QueryClient` is created **inside the `Root` component** (`useState` in `__root.tsx`) and exposed
through a `QueryClientProvider` in the component tree. Routes fetch data purely client-side via
query hooks (e.g. `useCardSearch` → `useQuery`).

Two consequences follow from a component-scoped client:

- **No SSR data.** The server renders the page before any query runs, so the first HTML contains a
  loading state, not content. The browser only starts fetching after hydration. The user sees a
  loading flash on first paint, and the HTML has no content for sharing/SEO.
- **Loaders cannot prefetch.** A route `loader` runs _outside_ React, so it has no access to the
  component-scoped `QueryClient`. The loader-prefetch pattern is simply not wireable as-is.

The card-search UI decision (decisions-log 2026-11-11) committed `/cards` to being **SSR-able** —
filters in the URL, content reconstructable from the link alone. `/cards` is the first route where
SSR data actually matters (auth pages have no list data; the dashboard is thin), so it is the
natural first adopter of a proper integration.

The canonical pattern is documented in the TanStack Router `router-query` composition skill shipped
with our installed version (router 1.170, start 1.169, query 5.104): put the `QueryClient` in the
**router context**, prefetch in loaders, subscribe in components. This ADR adopts it.

## Current Decision

### 1. `QueryClient` moves to the router context, created per request

Create the `QueryClient` inside the `getRouter()` factory (`router.tsx`) and pass it as router
`context`. A fresh client per `getRouter()` call means one client per SSR request — module-scope or
component-scope singletons risk leaking one user's cached data into another request's response (the
integration guide's highest-severity trap). The existing `staleTime: 30_000` default moves with it.

### 2. Root route declares the context

`__root.tsx` switches from `createRootRoute` to
`createRootRouteWithContext<{ queryClient: QueryClient }>()`. The
`useState(() => new QueryClient())` in `Root` is removed; the provider wrapping moves to the router
(`Wrap`, or the SSR integration's default provider — see §4). The existing language/theme root
loader and `ThemeProvider`/`ApiClientProvider`/i18n wiring are preserved unchanged.

### 3. `defaultPreloadStaleTime: 0`

Set on `createRouter`. Router has its own preload SWR cache (30s default); left on, it
short-circuits Query's freshness logic during preloading. Setting it to `0` makes TanStack Query the
single freshness authority.

### 4. SSR dehydration/hydration via the official integration

Use `@tanstack/react-router-ssr-query`'s `setupRouterSsrQueryIntegration({ router, queryClient })`.
It dehydrates query state on the server, hydrates on the client, streams queries resolved during
render, and handles `redirect()` thrown from queries — all behaviour we would otherwise hand-roll
with manual `dehydrate`/`hydrate`.

This adds one dependency (an official TanStack package, low supply-chain risk, versioned with the
router). **Open point to confirm at implementation:** TanStack Start owns the SSR entry, so step 1
of implementation verifies that `setupRouterSsrQueryIntegration` composes with Start's `getRouter()`
convention. If Start already provides dehydrate/hydrate hooks that conflict, we fall back to the
manual `dehydrate`/`hydrate` options on `createRouter` (no new dependency) and record the switch
here.

### 5. Route data pattern: shared `queryOptions`, loader prefetch, `useSuspenseQuery`

The loader prefetches with `context.queryClient.ensureQueryData(options)` (static — reuse cache, no
blocking refetch); the component reads with `useSuspenseQuery(options)` so it subscribes to the same
cache entry for background updates. Loader and component must share **one** query definition, so we
expose `queryOptions` factories from `packages/query` beside the existing hooks.

For `/cards`: add a `cardSearchQueryOptions(params)` factory in `packages/query`; `useCardSearch` is
refactored to consume it (behaviour unchanged for existing client-only callers), and the `/cards`
loader prefetches it while the page component moves from `useCardSearch` to
`useSuspenseQuery(cardSearchQueryOptions(params))`.

### Rollout

The wiring (§1–§4) is app-wide and done once. Existing routes keep working: the provider still wraps
the tree, so their `useQuery` calls are unaffected. Routes migrate to the loader +
`useSuspenseQuery` pattern **opportunistically**, not in a big bang — `/cards` is the only route
migrated in this ADR.

## Rationale

Prefetching in a loader against a context-scoped client is the only way a route's data reaches the
server-rendered HTML while TanStack Query stays the cache of record. Sharing a single `queryOptions`
definition between loader and component prevents the query-key/fetcher drift that a parallel
loader-fetch + hook would introduce. Doing the wiring now — while the first consumer (`/cards`) is
still simple — is deliberate: retrofitting it later across collection, decks, and the spotlight
would touch far more code.

## Trade-offs

**Benefits:** SSR-rendered content with no loading flash, shareable/SEO-friendly URLs, Query remains
the freshness authority, and a reusable loader+suspense convention for every future list route.

**Costs:** An app-wide change to `router.tsx` + `__root.tsx`; one new (official) dependency; a new
data-fetching convention the team must learn; Suspense boundaries (`pendingComponent` /
`errorComponent`) become required where `useSuspenseQuery` is used.

**Risks:** Per-request `QueryClient` isolation must be correct or user data leaks across SSR
requests — verify a fresh client per `getRouter()`. The Start-entry compatibility of the integration
helper is unconfirmed until step 1 (fallback: manual dehydrate/hydrate). The migration of
`cards/index.tsx` overlaps with the concurrent `/cards` UI work (grid/filters) — the loader +
suspense change must be merged with that component, not applied blindly.

## Coordination

`apps/web/src/routes/_authenticated/cards/index.tsx` is edited concurrently by the card-browse UI
work. This ADR's change there is confined to the `Route` object (`loader`) and swapping the page
component's data hook to `useSuspenseQuery`; the grid/filter JSX is owned by the UI work. Merge, do
not overwrite.

## Evolution History

### 2026-12-09: Initial proposal

- Chose router-context `QueryClient` + loader prefetch + `useSuspenseQuery` over the current
  component-scoped client, to make `/cards` SSR-render its data as decided on 2026-11-11.
- Left the dehydrate/hydrate mechanism (official package vs manual) to be finalised against the
  TanStack Start entry at implementation step 1.

### 2026-12-09: Dependency and timing confirmed with the developer

- Adopt the official `@tanstack/react-router-ssr-query` package (over hand-rolled
  dehydrate/hydrate), keeping the manual fallback only if it fails to compose with Start.
- Build the SSR foundation now, with `/cards` (still a placeholder render) as the first adopter,
  rather than waiting for the browse grid — accepted to avoid retrofitting the integration across
  many routes later.

### 2026-12-22: Accepted

- Status moved Draft → Active on merge of #144. The implementation — the app-wide router-context
  wiring (§1–§4), the shared `queryOptions` factories, and `/cards` as the first adopter with a
  placeholder render — lands in a separate follow-up PR, per the opportunistic rollout above.

## References

- [ADR-0016: TanStack Start adoption](./0016-tanstack-start.md)
- [ADR-0023: Authenticated route SSR guard](./0023-auth-guard-ssr-beforeload.md)
- [ADR-0032: Card search architecture](./0032-card-search-architecture.md)
- TanStack Router `router-query` composition skill (shipped with `@tanstack/react-router` 1.170)
- decisions-log 2026-11-11 — Card Search UI: filters-in-URL, `/cards` destination
