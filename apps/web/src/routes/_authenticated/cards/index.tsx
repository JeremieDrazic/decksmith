import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute, getRouteApi } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { CardSortSchema, type CardSearchQuery } from '@decksmith/schema/card/search';
import { ColorSchema, RaritySchema } from '@decksmith/schema/primitives/enums';
import { cardSearchQueryOptions } from '@decksmith/query';
import { Heading, Text } from '@decksmith/web-ui';

import { apiClient } from '../../../lib/api-client';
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
  /** Sort order. Absent = the service resolves the default (relevance if `q`, else name). */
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

  // The loader has already prefetched this exact query into the request's QueryClient
  // (ADR-0035), so on first paint the data is in cache and this does not suspend.
  const { data: result } = useSuspenseQuery(
    cardSearchQueryOptions(apiClient, toSearchParams(search))
  );

  return (
    <main className="mx-auto w-full max-w-6xl">
      <Heading as="h1" size="2xl" weight="semibold">
        {t('cards.title')}
      </Heading>

      {result.data.length === 0 ? (
        <Text as="p" tone="muted" className="mt-4">
          {t('cards.empty')}
        </Text>
      ) : (
        <ul className="mt-4 space-y-1">
          {result.data.map((card) => (
            <Text key={card.oracleId} as="li">
              {card.name}
            </Text>
          ))}
        </ul>
      )}
    </main>
  );
}

function CardsPending() {
  const { t } = useTranslation('common');
  return (
    <Text as="p" tone="muted" className="mx-auto mt-4 w-full max-w-6xl">
      {t('cards.loading')}
    </Text>
  );
}

function CardsError() {
  const { t } = useTranslation('common');
  return (
    <Text as="p" tone="error" className="mx-auto mt-4 w-full max-w-6xl">
      {t('cards.error')}
    </Text>
  );
}

export const Route = createFileRoute('/_authenticated/cards/')({
  validateSearch: validateCardsSearch,
  // Search params are not loader inputs by default; declaring them as deps re-runs the
  // loader (and re-prefetches) whenever the browse state changes.
  loaderDeps: ({ search }) => toSearchParams(search),
  // `staleTime: 'static'` reuses a fresh cache entry without a blocking refetch — the
  // prefetch semantics of the former `ensureQueryData` (ADR-0035 §5).
  loader: ({ context, deps }) =>
    context.queryClient.query({ ...cardSearchQueryOptions(apiClient, deps), staleTime: 'static' }),
  head: () => makePageHead('Cards'),
  pendingComponent: CardsPending,
  errorComponent: CardsError,
  component: CardsPage,
});
