import { createFileRoute, getRouteApi } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { cardSearchQueryOptions, useCardSearch } from '@decksmith/query';
import { CardSortSchema, type CardSearchQuery, type CardSort } from '@decksmith/schema/card/search';
import {
  ColorSchema,
  RaritySchema,
  type Color,
  type Rarity,
} from '@decksmith/schema/primitives/enums';
import { Heading, Text } from '@decksmith/web-ui';

import { apiClient } from '../../../lib/api-client';
import { ActiveFilterChips } from '../../../components/cards/ActiveFilterChips';
import { CardFilters } from '../../../components/cards/CardFilters';
import { CardFilterSheet } from '../../../components/cards/CardFilterSheet';
import { CardGrid } from '../../../components/cards/CardGrid';
import { CardGridSkeleton } from '../../../components/cards/CardGridSkeleton';
import { CardSearchField } from '../../../components/cards/CardSearchField';
import { CardsEmptyState } from '../../../components/cards/CardsEmptyState';
import { CardsErrorState } from '../../../components/cards/CardsErrorState';
import { CardSortControl } from '../../../components/cards/CardSortControl';
import { CardsPagination } from '../../../components/cards/CardsPagination';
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
  /** Rarity filter, e.g. `?rarities=rare,mythic`. */
  rarities: z.array(RaritySchema).optional(),
  /** Sort order. Absent = the service resolves the default (relevance if `q`, else newest). */
  sort: CardSortSchema.optional(),
  /** 1-based page number. Defaults to the first page. */
  page: z.coerce.number().int().min(1).default(1),
});

type CardsSearch = z.infer<typeof cardsSearchSchema>;

/** Browse state a malformed URL falls back to, so a bad param never breaks navigation. */
const DEFAULT_SEARCH: CardsSearch = { page: 1 };

/**
 * Validates the raw URL search params. On any failure (a hand-edited or malformed
 * param) it degrades to the default browse state rather than throwing and breaking
 * navigation.
 */
function validateCardsSearch(search: Record<string, unknown>): CardsSearch {
  const result = cardsSearchSchema.safeParse(search);
  return result.success ? result.data : DEFAULT_SEARCH;
}

/** Maps the validated URL search-state onto the API's query contract. */
function toSearchParams(search: CardsSearch): CardSearchQuery {
  return {
    query: search.q,
    colors: search.colors,
    rarities: search.rarities,
    sort: search.sort,
    page: search.page,
    limit: PAGE_SIZE,
  };
}

const routeApi = getRouteApi('/_authenticated/cards/');

function CardsPage() {
  const { t } = useTranslation('common');
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();

  const { data, isPending, isError, isFetching, refetch } = useCardSearch(toSearchParams(search));

  const colors = search.colors ?? [];
  const rarities = search.rarities ?? [];
  const hasQuery = search.q !== undefined;

  // Any criterion change returns to page 1; a page change keeps everything else.
  const setQuery = (query: string): void => {
    void navigate({
      search: (prev) => ({ ...prev, q: query === '' ? undefined : query, page: 1 }),
    });
  };
  const setColors = (next: Color[]): void => {
    void navigate({
      search: (prev) => ({ ...prev, colors: next.length > 0 ? next : undefined, page: 1 }),
    });
  };
  const setRarities = (next: Rarity[]): void => {
    void navigate({
      search: (prev) => ({ ...prev, rarities: next.length > 0 ? next : undefined, page: 1 }),
    });
  };
  const setSort = (sort: CardSort): void => {
    void navigate({ search: (prev) => ({ ...prev, sort, page: 1 }) });
  };
  const setPage = (page: number): void => {
    void navigate({ search: (prev) => ({ ...prev, page }) });
  };
  const resetFilters = (): void => {
    void navigate({
      search: (prev) => ({ ...prev, colors: undefined, rarities: undefined, page: 1 }),
    });
  };
  const clearAll = (): void => {
    void navigate({ search: (prev) => ({ page: 1, sort: prev.sort }) });
  };

  const removeChip = (key: string): void => {
    if (key === 'q') {
      setQuery('');
    } else if (key.startsWith('color:')) {
      setColors(colors.filter((color) => `color:${color}` !== key));
    } else if (key.startsWith('rarity:')) {
      setRarities(rarities.filter((rarity) => `rarity:${rarity}` !== key));
    }
  };

  const chips = [
    ...(search.q === undefined ? [] : [{ key: 'q', label: `“${search.q}”` }]),
    ...colors.map((color) => ({ key: `color:${color}`, label: t(`cardBrowser.colors.${color}`) })),
    ...rarities.map((rarity) => ({
      key: `rarity:${rarity}`,
      label: t(`cardBrowser.rarities.${rarity}`),
    })),
  ];

  const pageCount = data ? Math.ceil(data.total / PAGE_SIZE) : 0;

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

      <section aria-label={t('cardBrowser.search')} className="flex flex-col gap-4">
        <CardSearchField key={search.q ?? ''} value={search.q ?? ''} onSearch={setQuery} />

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <div className="hidden md:block">
              <CardFilters
                colors={colors}
                rarities={rarities}
                onColorsChange={setColors}
                onRaritiesChange={setRarities}
                onReset={resetFilters}
              />
            </div>
            <div className="md:hidden">
              <CardFilterSheet
                colors={colors}
                rarities={rarities}
                onColorsChange={setColors}
                onRaritiesChange={setRarities}
                onReset={resetFilters}
                resultCount={data?.total}
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            {data ? (
              <Text size="sm" tone="muted" role="status">
                {t('cardBrowser.resultCount', { count: data.total })}
              </Text>
            ) : null}
            <CardSortControl value={search.sort} hasQuery={hasQuery} onChange={setSort} />
          </div>
        </div>

        <ActiveFilterChips chips={chips} onRemove={removeChip} onClearAll={clearAll} />
      </section>

      <section aria-live="polite">
        {isPending ? (
          <div role="status" aria-busy="true" aria-label={t('cardBrowser.loading')}>
            <CardGridSkeleton count={PAGE_SIZE} />
          </div>
        ) : isError ? (
          <CardsErrorState onRetry={() => void refetch()} />
        ) : data.data.length === 0 ? (
          <CardsEmptyState onClear={clearAll} />
        ) : (
          <div
            aria-busy={isFetching || undefined}
            className={isFetching ? 'opacity-60 transition-opacity duration-fast' : undefined}
          >
            <CardGrid results={data.data} />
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
  // Prefetch the page into the request's QueryClient for SSR/first paint (ADR-0035).
  // `staleTime: 'static'` reuses a fresh cache entry without a blocking refetch. Errors
  // are swallowed so a failed prefetch never triggers the route error boundary — the
  // component's `useCardSearch` surfaces loading/error locally, keeping the controls
  // mounted (and `keepPreviousData` smooth during pagination).
  loader: ({ context, deps }) =>
    context.queryClient
      .query({ ...cardSearchQueryOptions(apiClient, deps), staleTime: 'static' })
      .catch(() => null),
  head: () => makePageHead('Cards'),
  component: CardsPage,
});
