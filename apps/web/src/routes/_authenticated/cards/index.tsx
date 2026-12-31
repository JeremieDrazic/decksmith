import { captureException } from '@sentry/react';
import { createFileRoute, getRouteApi, Navigate, useLoaderData } from '@tanstack/react-router';
import { useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import {
  cardSearchQueryOptions,
  useCardKeywords,
  useCardSearch,
  useCardSets,
} from '@decksmith/query';
import {
  CardSortSchema,
  MatchOpSchema,
  type CardSearchQuery,
  type CardSort,
} from '@decksmith/schema/card/search';
import type { CardSet } from '@decksmith/schema/card/sets';
import { ColorSchema, FormatSchema, RaritySchema } from '@decksmith/schema/primitives/enums';
import { BREAKPOINTS, Heading, Text, useIsHydrated, useMediaQuery } from '@decksmith/web-ui';

import { apiClient } from '../../../lib/api-client';
import { applyFiltersPatch } from '../../../components/cards/apply-filters-patch/apply-filters-patch';
import type { CardFilters } from '../../../components/cards/card-filters.types';
import { filtersToSearchPatch } from '../../../components/cards/filters-to-search-patch/filters-to-search-patch';
import { getCardResultsStatus } from '../../../components/cards/card-results-status';
import { CardResults } from '../../../components/cards/CardResults';
import { CardResultsSkeleton } from '../../../components/cards/CardResultsSkeleton';
import { CardSearchBar } from '../../../components/cards/CardSearchBar';
import { CardsEmptyState } from '../../../components/cards/CardsEmptyState';
import { CardsErrorState } from '../../../components/cards/CardsErrorState';
import { CardSortControl } from '../../../components/cards/CardSortControl';
import { CardsPagination } from '../../../components/cards/CardsPagination';
import { resolvePageOverflow } from '../../../components/cards/resolve-page-overflow';
import { searchToFilters } from '../../../components/cards/search-to-filters/search-to-filters';
import { makePageHead } from '../../../lib/head/make-page-head';

/** Results requested per page — fixed for v1 (no page-size picker yet). */
const PAGE_SIZE = 20;

/**
 * URL search-param contract for `/cards`. The URL is the single source of truth
 * for the browse state, so every field is reconstructable from the link alone.
 */
const cardsSearchSchema = z.object({
  /** Full-text query. Short name in the URL (`?q=`), mapped to `query` for the API. */
  q: z.string().trim().min(1).optional(),
  /** Colour filter, e.g. `?colors=R,U` (array in the URL, CSV'd by the api-client). */
  colors: z.array(ColorSchema).optional(),
  /** Colour-identity filter (subset), e.g. `?identity=R,G` or `?identity=C` (colourless). */
  identity: z.array(ColorSchema).optional(),
  /** Rarity filter, e.g. `?rarities=rare,mythic`. */
  rarities: z.array(RaritySchema).optional(),
  /** Inclusive mana-value bounds, e.g. `?cmcMin=3&cmcMax=3` (exactly 3). */
  cmcMin: z.coerce.number().int().nonnegative().optional(),
  cmcMax: z.coerce.number().int().nonnegative().optional(),
  /** Format legality, e.g. `?formats=commander` — keeps cards legal in any of these. */
  formats: z.array(FormatSchema).optional(),
  /** Set/edition filter, e.g. `?sets=fdn` (array in the URL, CSV'd by the api-client). */
  sets: z.array(z.string().trim().min(1)).optional(),
  /** Finish filter, e.g. `?finishes=foil` (array in the URL, CSV'd by the api-client). */
  finishes: z.array(z.string().trim().min(1)).optional(),
  /** Card-type terms, e.g. `?cardType=legendary,creature` (array in the URL), per `cardTypeOp`. */
  cardType: z.array(z.string().trim().min(1)).optional(),
  /** Oracle-text query, e.g. `?oracle=draw a card` — one free-text substring (not a list). */
  oracle: z.string().trim().min(1).optional(),
  /** Keyword-ability filter, e.g. `?keywords=Flying,Trample` (array in the URL, CSV'd). */
  keywords: z.array(z.string().trim().min(1)).optional(),
  /** How keywords combine: `and` = all. Absent reads as any (OR); kept even below two keywords. */
  keywordsOp: MatchOpSchema.optional(),
  /** Card-type operator, written only as `or` (absent = and). */
  cardTypeOp: MatchOpSchema.optional(),
  /** Sort order. Absent = the service resolves the default (relevance if `q`, else newest). */
  sort: CardSortSchema.optional(),
  /** 1-based page number. Defaults to the first page. */
  page: z.coerce.number().int().min(1).default(1),
});

type CardsSearch = z.infer<typeof cardsSearchSchema>;

/**
 * Parses one search field in isolation, falling back to undefined when it is absent or
 * malformed. Field-by-field parsing is what lets one bad param drop only itself instead
 * of resetting the whole browse state.
 */
function parseField<S extends z.ZodType>(schema: S, value: unknown): z.infer<S> | undefined {
  const result = schema.safeParse(value);
  return result.success ? result.data : undefined;
}

/**
 * Validates and normalises the raw URL search params. Each field is parsed on its own,
 * so a partly-malformed URL keeps its valid parts; two normalisations then keep the
 * URL, the UI and the API query in agreement:
 * - the multiple-choice arrays (rarity, finish, set/edition, keywords) are deduped, so a
 *   hand-edited `?sets=fdn&sets=fdn` cannot render two same-key chips;
 * - `sort=relevance` without a query cannot rank anything, so it is dropped (the service
 *   then applies its newest-first default), matching `resolveCardSort`.
 */
function validateCardsSearch(search: Record<string, unknown>): CardsSearch {
  const shape = cardsSearchSchema.shape;
  const q = parseField(shape.q, search['q']);
  const sort = parseField(shape.sort, search['sort']);
  // Multi-select edition: dedupe a hand-edited `?sets=fdn&sets=fdn` so a repeated code
  // cannot render two same-key chips or inflate the active-filter count.
  const sets = parseField(shape.sets, search['sets']);
  const rarities = parseField(shape.rarities, search['rarities']);
  const finishes = parseField(shape.finishes, search['finishes']);
  const formats = parseField(shape.formats, search['formats']);
  // Same dedupe for the multi-select keyword filter.
  const rawKeywords = parseField(shape.keywords, search['keywords']);
  const keywords = rawKeywords ? [...new Set(rawKeywords)] : undefined;
  return {
    q,
    colors: parseField(shape.colors, search['colors']),
    identity: parseField(shape.identity, search['identity']),
    rarities: rarities ? [...new Set(rarities)] : undefined,
    cmcMin: parseField(shape.cmcMin, search['cmcMin']),
    cmcMax: parseField(shape.cmcMax, search['cmcMax']),
    formats: formats ? [...new Set(formats)] : undefined,
    sets: sets ? [...new Set(sets)] : undefined,
    finishes: finishes ? [...new Set(finishes)] : undefined,
    cardType: parseField(shape.cardType, search['cardType']),
    oracle: parseField(shape.oracle, search['oracle']),
    keywords,
    // Kept with any number of keywords: it can be set before picking, and acts from the second.
    keywordsOp: parseField(shape.keywordsOp, search['keywordsOp']),
    cardTypeOp: parseField(shape.cardTypeOp, search['cardTypeOp']),
    sort: sort === CardSortSchema.enum.relevance && q === undefined ? undefined : sort,
    page: parseField(shape.page, search['page']) ?? 1,
  };
}

/** Maps the validated URL search-state onto the API's query contract. */
function toSearchParams(search: CardsSearch): CardSearchQuery {
  return {
    query: search.q,
    colors: search.colors,
    identity: search.identity,
    rarities: search.rarities,
    cmcMin: search.cmcMin,
    cmcMax: search.cmcMax,
    formats: search.formats,
    sets: search.sets,
    finishes: search.finishes,
    cardType: search.cardType,
    oracle: search.oracle,
    keywords: search.keywords,
    keywordsOp: search.keywordsOp,
    cardTypeOp: search.cardTypeOp,
    sort: search.sort,
    page: search.page,
    limit: PAGE_SIZE,
  };
}

/** The UI's empty filter state — a Reset maps it through `filtersToSearchPatch`. */
const EMPTY_FILTERS: CardFilters = { colors: [], identity: [], rarities: [], sets: [] };

/** One empty list for the whole session: a `= []` default would be a new array on every render. */
const NO_SETS: CardSet[] = [];
const NO_KEYWORDS: string[] = [];

const routeApi = getRouteApi('/_authenticated/cards/');

function CardsPage() {
  const { t } = useTranslation('common');
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();

  const { data, isPending, isError, isPlaceholderData, refetch } = useCardSearch(
    toSearchParams(search)
  );
  // The set list for the edition filter — server data, fetched once and cached here
  // rather than drilled as a hook into the filter composers (which stay presentational).
  const { data: sets = NO_SETS } = useCardSets();
  // The keyword vocabulary for the keyword filter — likewise server data fetched once here.
  const { data: keywords = NO_KEYWORDS } = useCardKeywords();

  // Focus target for keyboard users after a page change or a reset: without it focus
  // stays on the (now-unmounted or far-below) control that triggered the change.
  // Order matters: callers run focusResults() synchronously in the handler, before the
  // re-render marks the results `inert` (see below) — so focus moves to this section
  // (outside the inert subtree) and never onto a pager button as it turns inert, which
  // browsers would otherwise drop to <body>. Keep it synchronous; never move it behind an
  // effect or awaited navigation.
  const resultsRef = useRef<HTMLElement>(null);
  const focusResults = useCallback((): void => {
    resultsRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    resultsRef.current?.focus({ preventScroll: true });
  }, []);
  // Clearing the last filter (or Reset) unmounts the chip group, so focus is moved here to
  // keep it off `document.body` (WCAG 2.4.3). Unlike a page change this is not navigation, so
  // it skips the smooth scroll and only nudges the region into view when it is off-screen —
  // the viewport does not jump when the user is already at the top (where the chips live).
  const focusResultsAfterClear = useCallback((): void => {
    resultsRef.current?.scrollIntoView({ block: 'nearest' });
    resultsRef.current?.focus({ preventScroll: true });
  }, []);

  // Choose the gallery grid (wide) or the mobile list, seeded from the shell's viewport
  // cookie on the server and corrected to the live viewport after hydration — the same
  // no-flash pattern as AppShell, so a desktop reload never paints the mobile list first.
  const { wide: initialWide } = useLoaderData({ from: '/_authenticated' });
  const measured = useMediaQuery(BREAKPOINTS.md);
  const isHydrated = useIsHydrated();
  const wide = isHydrated ? measured : initialWide;

  // Selected with the router's structural sharing: the filter state keeps its identity until a
  // filter changes, so a page, sort or query change leaves the filter composers alone. Every
  // handler below is stable too; the memoised sections then render only for a change of their own.
  const filters = routeApi.useSearch({ select: searchToFilters });
  const hasQuery = search.q !== undefined;

  // Any criterion change returns to page 1; a page change keeps everything else. Each handler
  // derives the next URL from the previous one inside `navigate`, never from a value captured here.
  const setQuery = useCallback(
    (query: string): void => {
      void navigate({
        search: (prev) => ({ ...prev, q: query === '' ? undefined : query, page: 1 }),
      });
    },
    [navigate]
  );
  // One setter for every filter: a control sends the fields it changes, `applyFiltersPatch` merges
  // them into the previous URL's filters (ADR-0018 § State Management — a new dimension maps itself
  // there, never a new prop threaded through the tree).
  const setFilters = useCallback(
    (patch: Partial<CardFilters>): void => {
      void navigate({ search: (prev) => applyFiltersPatch(prev, patch) });
    },
    [navigate]
  );
  const setSort = useCallback(
    (sort: CardSort): void => {
      void navigate({ search: (prev) => ({ ...prev, sort, page: 1 }) });
    },
    [navigate]
  );
  const setPage = useCallback(
    (page: number): void => {
      void navigate({ search: (prev) => ({ ...prev, page }) });
      focusResults();
    },
    [navigate, focusResults]
  );
  // Reset = mapping the empty filter state through the same patch, so one function owns the
  // filter → URL mapping (no second list of params to keep in step).
  const resetFilters = useCallback((): void => {
    void navigate({
      search: (prev) => ({ ...prev, ...filtersToSearchPatch(EMPTY_FILTERS), page: 1 }),
    });
  }, [navigate]);
  const clearAll = useCallback((): void => {
    void navigate({ search: (prev) => ({ page: 1, sort: prev.sort }) });
    focusResults();
  }, [navigate, focusResults]);

  const pageCount = data ? Math.ceil(data.total / PAGE_SIZE) : 0;

  // Clamp an out-of-range `?page` to the last page (see resolvePageOverflow), with `replace` so
  // the bad URL leaves no history. Skipped on placeholder data (keepPreviousData): its pageCount
  // is the previous query's, so clamping then would redirect against the wrong total and lose the
  // URL — the real data re-evaluates and converges.
  const overflowPage =
    data && !isPlaceholderData ? resolvePageOverflow(search.page, pageCount) : null;
  if (overflowPage !== null) {
    const toLastPage = (prev: CardsSearch): CardsSearch => ({ ...prev, page: overflowPage });
    return <Navigate from="/cards/" to="." search={toLastPage} replace />;
  }

  // A single always-mounted status line carries the state to assistive tech (loading,
  // count + page position, empty), so a live region never dumps the whole result subtree.
  // The error state owns its own `role="alert"`, so the status stays silent there to avoid
  // a double announcement. Logic extracted to a pure, tested descriptor.
  const status = getCardResultsStatus({
    isPending,
    isError,
    isPlaceholderData,
    total: data?.total,
    resultsOnPage: data?.data.length,
    page: search.page,
    pageCount,
  });
  const statusMessage = status ? t(status.key, status.params) : '';

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <header className="space-y-1">
        <Heading as="h1" size="2xl" weight="semibold">
          {t('cardBrowser.title')}
        </Heading>
        <Text as="p" tone="muted">
          {t('cardBrowser.subtitle')}
        </Text>
      </header>

      <div className="flex flex-col gap-4">
        <CardSearchBar
          query={search.q ?? ''}
          onSearch={setQuery}
          filters={filters}
          onFiltersChange={setFilters}
          onReset={resetFilters}
          onEmptied={focusResultsAfterClear}
          resultCount={data?.total ?? 0}
          sets={sets}
          keywords={keywords}
          wide={wide}
        />

        <div className="flex flex-wrap items-center gap-3">
          <Text size="sm" tone="muted" role="status" aria-live="polite" className="min-h-5">
            {statusMessage}
          </Text>
          <div className="ml-auto">
            <CardSortControl value={search.sort} hasQuery={hasQuery} onChange={setSort} />
          </div>
        </div>
      </div>

      <section
        ref={resultsRef}
        tabIndex={-1}
        aria-label={t('cardBrowser.results')}
        className="outline-none"
      >
        {isPending ? (
          <CardResultsSkeleton count={PAGE_SIZE} wide={wide} />
        ) : isError ? (
          <CardsErrorState onRetry={() => void refetch()} />
        ) : data.data.length === 0 ? (
          <CardsEmptyState onClear={clearAll} />
        ) : (
          <div
            // Placeholder data = the previous page shown while new criteria load. `inert`
            // makes that stale grid non-interactive and drops it from the a11y tree (the
            // "Loading…" status is the live cue); the dim is the visual cue. A same-criteria
            // background refetch is not placeholder, so it stays fully live.
            aria-busy={isPlaceholderData || undefined}
            inert={isPlaceholderData}
            // Keep `transition-opacity` on both edges. Applying it only while dimmed meant the
            // class — transition included — was removed in the same commit the fresh data landed,
            // so opacity jumped 60→100 with no animation: a visible flick on a fast query (most
            // reset/filter changes). Leaving the transition mounted lets the return to full
            // opacity animate too, so the dim eases in and out instead of snapping.
            className={`transition-opacity duration-fast${isPlaceholderData ? ' opacity-60' : ''}`}
          >
            <CardResults results={data.data} wide={wide} />
            <CardsPagination
              page={search.page}
              pageCount={pageCount}
              totalCount={data.total}
              pageSize={PAGE_SIZE}
              onPageChange={setPage}
            />
          </div>
        )}
      </section>
    </main>
  );
}

export const Route = createFileRoute('/_authenticated/cards/')({
  validateSearch: validateCardsSearch,
  // Search params are not loader inputs by default; declaring them as deps re-runs the
  // loader (and re-prefetches) whenever the browse state changes.
  loaderDeps: ({ search }) => toSearchParams(search),
  // Warm the request's QueryClient for SSR/first paint (ADR-0035): `staleTime: 'static'`
  // reuses a fresh cache entry without a blocking refetch. A failed prefetch is reported but
  // not rethrown, so it never trips the route error boundary — the component's `useCardSearch`
  // surfaces loading/error locally, keeping the controls mounted.
  //
  // Crucially, the loader blocks the navigation **only on the server**. On the client it does
  // nothing and returns immediately, so a filter change commits the URL at once: the active
  // chips and the search state update instantly, and `useCardSearch` (useQuery +
  // `keepPreviousData`) shows the one established pending pattern — the stale grid dimmed
  // `inert` plus the "loading" status line — while the new query resolves. A loader that
  // blocked on the client would instead freeze the whole page with no cue until the query
  // returned, which reads as "nothing happened" (the bug this fixes). `useCardSearch` is the
  // single client fetch path, so skipping the client prefetch only drops a duplicate request.
  loader: ({ context, deps }) => {
    if (!import.meta.env.SSR) {
      return;
    }
    return context.queryClient
      .query({ ...cardSearchQueryOptions(apiClient, deps), staleTime: 'static' })
      .catch((error: unknown) => {
        captureException(error);
        return null;
      });
  },
  head: () => makePageHead('Cards'),
  component: CardsPage,
});
