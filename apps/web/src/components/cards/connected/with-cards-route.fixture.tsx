import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  defaultStringifySearch,
  RouterProvider,
  useRouterState,
} from '@tanstack/react-router';
import { createContext, use, useState, type ComponentType, type ReactNode } from 'react';

import { createApiClient } from '@decksmith/api-client';
import { ApiClientProvider } from '@decksmith/query';
import type { CardSearchQuery, CardSearchResponse } from '@decksmith/schema/card/search';
import { toPaginated } from '@decksmith/schema/primitives/pagination';
import { noop } from '@decksmith/utils';

import type { CardsSearch } from '../cards-search.types';
import { SAMPLE_CARD_SETS } from '../card-sets.fixture';
import { validateCardsSearch } from '../validate-cards-search/validate-cards-search';

/** The keyword vocabulary the stub API answers with. */
const SAMPLE_KEYWORDS = ['Flying', 'Trample', 'Haste'];

/** The story being shown, handed to the route's component through React, not a closure. */
const StoryContent = createContext<ReactNode>(null);

/** The route's page in a story: the current URL, then the story itself. */
function StoryPage() {
  const href = useRouterState({ select: (state) => state.location.href });
  return (
    <div className="space-y-3">
      <output aria-label="URL" className="block font-mono text-xs break-all text-text-muted">
        {decodeURIComponent(href)}
      </output>
      {use(StoryContent)}
    </div>
  );
}

/**
 * A router that holds one page, `/cards`, under the same route id and with the same search
 * validation as the app. Built per story, in memory: nothing touches the browser's address bar.
 * It has no loader and no guard: a connected component reads the URL and the queries, not those.
 */
function createCardsStoryRouter(search: Partial<CardsSearch>) {
  const rootRoute = createRootRoute();
  const authenticated = createRoute({ getParentRoute: () => rootRoute, id: '_authenticated' });
  const cards = createRoute({
    getParentRoute: () => authenticated,
    path: '/cards/',
    validateSearch: validateCardsSearch,
    component: StoryPage,
  });
  return createRouter({
    routeTree: rootRoute.addChildren([authenticated.addChildren([cards])]),
    history: createMemoryHistory({ initialEntries: [`/cards/${defaultStringifySearch(search)}`] }),
    defaultStructuralSharing: true,
  });
}

/** The result counts the stub API answers with: one for any colour filter, one without. */
const TOTAL_WITH_COLOURS = 42;
const TOTAL_UNFILTERED = 128;
/** A search for this colour never answers: a story can then look at the page while it loads. */
const NEVER_ANSWERED_COLOUR = 'G';

/**
 * An API client that answers from fixtures and never reaches a server: the two reference lists,
 * and a search with no card and a total that depends on the colours asked for, so a story can
 * see the count follow the URL (and, for one colour, see a search that is still loading).
 */
function createStubApiClient() {
  const client = createApiClient('http://story.invalid');
  return {
    ...client,
    cards: {
      ...client.cards,
      getSets: () => Promise.resolve(SAMPLE_CARD_SETS),
      getKeywords: () => Promise.resolve(SAMPLE_KEYWORDS),
      search: (query: CardSearchQuery): Promise<CardSearchResponse> =>
        query.colors?.includes(NEVER_ANSWERED_COLOUR)
          ? new Promise(noop)
          : Promise.resolve(
              toPaginated<CardSearchResponse['data'][number]>([], {
                total: query.colors?.length ? TOTAL_WITH_COLOURS : TOTAL_UNFILTERED,
                page: query.page,
                limit: query.limit,
              })
            ),
    },
  };
}

function CardsRouteHost({
  search,
  children,
}: {
  search: Partial<CardsSearch>;
  children: ReactNode;
}) {
  const [router] = useState(() => createCardsStoryRouter(search));
  // No retry: a call the stub does not answer fails at once, instead of after three silent tries.
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: false } } })
  );
  const [apiClient] = useState(createStubApiClient);
  return (
    <QueryClientProvider client={queryClient}>
      <ApiClientProvider client={apiClient}>
        <StoryContent value={children}>
          <RouterProvider router={router} />
        </StoryContent>
      </ApiClientProvider>
    </QueryClientProvider>
  );
}

/**
 * Storybook decorator for a component connected to the `/cards` route: it mounts the story as
 * that route's page, in a memory router with the app's own search validation, with a stub API
 * client for the reference lists. The story starts on the URL given by
 * `parameters.cardsSearch` (a search object, e.g. `{ colors: ['U'] }`), and shows the current URL
 * above the component, so a `play` can assert what a click wrote to it.
 *
 * Typed by its shape, not by Storybook's `Decorator`: this file is also in the app's own type
 * program, which does not know Storybook's renderer types.
 *
 * @param Story - The story to mount as the page.
 * @param context - Storybook's story context; only `parameters.cardsSearch` is read.
 */
export function withCardsRoute(
  Story: ComponentType,
  { parameters }: { parameters: Record<string, unknown> }
) {
  const search = (parameters['cardsSearch'] as Partial<CardsSearch> | undefined) ?? {};
  return (
    <CardsRouteHost search={search}>
      <Story />
    </CardsRouteHost>
  );
}
