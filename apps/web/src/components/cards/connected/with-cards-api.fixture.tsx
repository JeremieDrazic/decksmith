import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, type ComponentType, type ReactNode } from 'react';

import { ApiClientProvider } from '@decksmith/query';

import { createStubApiClient } from './stub-api-client.fixture';

function CardsApiHost({ children }: { children: ReactNode }) {
  // No retry: a call the stub does not answer fails at once, instead of after three silent tries.
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: false } } })
  );
  const [apiClient] = useState(createStubApiClient);
  return (
    <QueryClientProvider client={queryClient}>
      <ApiClientProvider client={apiClient}>{children}</ApiClientProvider>
    </QueryClientProvider>
  );
}

/**
 * Storybook decorator for a presentational component that shows edition symbols: each symbol
 * fetches its own drawing ({@link ConnectedSetSymbol}), so the story needs a query cache and an
 * API client. Both are in memory and answer from fixtures. The component's own props still come
 * from the story: use {@link withCardsRoute} for a component that reads the URL.
 *
 * @param Story - The story to render.
 */
export function withCardsApi(Story: ComponentType) {
  return (
    <CardsApiHost>
      <Story />
    </CardsApiHost>
  );
}
