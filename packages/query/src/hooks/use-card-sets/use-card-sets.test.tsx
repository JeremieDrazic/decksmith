import { renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';

import { createApiClient } from '@decksmith/api-client';
import { server } from '@decksmith/test-utils/server';
import { createQueryWrapper } from '@decksmith/test-utils/query-wrapper';

import { ApiClientProvider } from '../../context/context.js';
import { useCardSets } from './use-card-sets.js';

const BASE_URL = 'http://localhost:3000';

const setsResponse = [
  { code: 'm11', name: 'Magic 2011' },
  { code: 'lea', name: 'Limited Edition Alpha' },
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

describe('useCardSets', () => {
  it('returns the sets list on success', async () => {
    server.use(http.get(`${BASE_URL}/api/v1/cards/sets`, () => HttpResponse.json(setsResponse)));

    const { result } = renderHook(() => useCardSets(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toHaveLength(2);
    expect(result.current.data?.[0]).toEqual({ code: 'm11', name: 'Magic 2011' });
    expect(result.current.errorCode).toBeUndefined();
  });

  it('returns an empty list without error when there are no sets', async () => {
    server.use(http.get(`${BASE_URL}/api/v1/cards/sets`, () => HttpResponse.json([])));

    const { result } = renderHook(() => useCardSets(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual([]);
  });

  it('surfaces the error state when the request fails', async () => {
    server.use(
      http.get(`${BASE_URL}/api/v1/cards/sets`, () => HttpResponse.json(null, { status: 500 }))
    );

    const { result } = renderHook(() => useCardSets(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(result.current.data).toBeUndefined();
  });
});
