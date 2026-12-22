import { createFileRoute, getRouteApi, Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { CardSortSchema, type CardSearchQuery } from '@decksmith/schema/card/search';
import { ColorSchema, RaritySchema } from '@decksmith/schema/primitives/enums';
import { useCardSearch } from '@decksmith/query';
import { Heading, Text } from '@decksmith/web-ui';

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

const routeApi = getRouteApi('/_authenticated/cards/');

function CardsPage() {
  const { t } = useTranslation('common');
  const { q, colors, rarities, sort, page } = routeApi.useSearch();

  // Map the URL search-state onto the hook's query contract.
  const params: CardSearchQuery = {
    query: q,
    colors,
    rarities,
    sort,
    page,
    limit: PAGE_SIZE,
  };

  const { data: result, isPending, isError } = useCardSearch(params);

  return (
    <main className="mx-auto w-full max-w-6xl">
      <Heading as="h1" size="2xl" weight="semibold">
        {t('cards.title')}
      </Heading>

      {isError ? (
        <Text as="p" tone="error" className="mt-4">
          {t('cards.error')}
        </Text>
      ) : null}

      {isPending ? (
        <Text as="p" tone="muted" className="mt-4">
          {t('cards.loading')}
        </Text>
      ) : null}

      {result && result.data.length === 0 ? (
        <Text as="p" tone="muted" className="mt-4">
          {t('cards.empty')}
        </Text>
      ) : null}

      {result && result.data.length > 0 ? (
        <ul className="mt-4 space-y-1">
          {result.data.map((card) => (
            <Text key={card.oracleId} as="li">
              <Link to="/cards/$oracleId" params={{ oracleId: card.oracleId }}>
                {card.name}
              </Link>
            </Text>
          ))}
        </ul>
      ) : null}
    </main>
  );
}

export const Route = createFileRoute('/_authenticated/cards/')({
  validateSearch: validateCardsSearch,
  head: () => makePageHead('Cards'),
  component: CardsPage,
});
