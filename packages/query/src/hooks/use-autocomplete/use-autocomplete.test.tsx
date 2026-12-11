import { renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';

import { createApiClient } from '@decksmith/api-client';
import { server } from '@decksmith/test-utils/server';
import { createQueryWrapper } from '@decksmith/test-utils/query-wrapper';

import { ApiClientProvider } from '../../context/context.js';
import { useAutocomplete } from './use-autocomplete.js';

const BASE_URL = 'http://localhost:3000';

const suggestions = [
  {
    oracleId: '11111111-1111-4111-8111-111111111111',
    name: 'Lightning Bolt',
    manaCost: '{R}',
    typeLine: 'Instant',
    colors: ['R'],
    cmc: 1,
    imageUrl: null,
  },
];

function createWrapper() {
  const QueryWrapper = createQueryWrapper();
  const apiClient = createApiClient(BASE_URL);
  return ({ children }: { children: ReactNode }) => (
    <QueryWrapper>
      <ApiClientProvider client={apiClient}>{children}</ApiClientProvider>
    </QueryWrapper>
  );
}

describe('useAutocomplete', () => {
  it('returns suggestions once the query reaches the minimum length', async () => {
    server.use(
      http.get(`${BASE_URL}/api/v1/cards/autocomplete`, () => HttpResponse.json(suggestions))
    );

    const { result } = renderHook(() => useAutocomplete('bol'), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.[0]?.name).toBe('Lightning Bolt');
    expect(result.current.errorCode).toBeUndefined();
  });

  it('does not fire a request below the minimum length', async () => {
    let called = false;
    server.use(
      http.get(`${BASE_URL}/api/v1/cards/autocomplete`, () => {
        called = true;
        return HttpResponse.json(suggestions);
      })
    );

    const { result } = renderHook(() => useAutocomplete('bo'), { wrapper: createWrapper() });

    // enabled:false → the query is idle, never fetches.
    expect(result.current.fetchStatus).toBe('idle');
    expect(result.current.isSuccess).toBe(false);
    expect(called).toBe(false);
  });

  it('sets errorCode when the API returns an error', async () => {
    server.use(
      http.get(`${BASE_URL}/api/v1/cards/autocomplete`, () =>
        HttpResponse.json(
          {
            statusCode: 400,
            error: 'Bad Request',
            code: 'VALIDATION_ERROR',
            message: 'Invalid query.',
          },
          { status: 400 }
        )
      )
    );

    const { result } = renderHook(() => useAutocomplete('bolt'), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(result.current.errorCode).toBe('VALIDATION_ERROR');
    expect(result.current.data).toBeUndefined();
  });
});
