import { QueryClient } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { createApiClient } from '@decksmith/api-client';
import type { CardSearchQuery } from '@decksmith/schema/card/search';
import { server } from '@decksmith/test-utils/server';

import { cardKeys, cardSearchQueryOptions } from './card-search-query-options.js';

const BASE_URL = 'http://localhost:3000';

const searchResponse = {
  data: [
    {
      oracleId: '11111111-1111-4111-8111-111111111111',
      name: 'Lightning Bolt',
      manaCost: '{R}',
      typeLine: 'Instant',
      colors: ['R'],
      cmc: 1,
      imageUrl: 'https://cards.example/bolt.jpg',
    },
  ],
  total: 1,
  page: 1,
  limit: 20,
};

describe('cardSearchQueryOptions', () => {
  it('builds the query key from the params, keyed independently per combination', () => {
    const params: CardSearchQuery = { query: 'bolt', colors: ['R'], page: 2, limit: 20 };

    expect(cardSearchQueryOptions(createApiClient(BASE_URL), params).queryKey).toEqual(
      cardKeys.search(params)
    );
    // A different page is a different cache entry.
    expect(cardKeys.search({ ...params, page: 3 })).not.toEqual(cardKeys.search(params));
  });

  it('fetches through the client when the query runs (the loader prefetch path)', async () => {
    let capturedUrl = '';
    server.use(
      http.get(`${BASE_URL}/api/v1/cards/search`, ({ request }) => {
        capturedUrl = request.url;
        return HttpResponse.json(searchResponse);
      })
    );

    const queryClient = new QueryClient();
    const result = await queryClient.query(
      cardSearchQueryOptions(createApiClient(BASE_URL), {
        query: 'bolt',
        colors: ['R', 'U'],
        page: 1,
        limit: 20,
      })
    );

    expect(result.total).toBe(1);
    expect(result.data[0]?.name).toBe('Lightning Bolt');
    expect(new URL(capturedUrl).searchParams.get('colors')).toBe('R,U');
  });

  it('propagates an API error from the query', async () => {
    server.use(
      http.get(`${BASE_URL}/api/v1/cards/search`, () =>
        HttpResponse.json(
          { statusCode: 400, error: 'Bad Request', code: 'VALIDATION_ERROR', message: 'Invalid.' },
          { status: 400 }
        )
      )
    );

    const queryClient = new QueryClient();

    await expect(
      queryClient.query(cardSearchQueryOptions(createApiClient(BASE_URL), { page: 1, limit: 20 }))
    ).rejects.toThrow();
  });
});
