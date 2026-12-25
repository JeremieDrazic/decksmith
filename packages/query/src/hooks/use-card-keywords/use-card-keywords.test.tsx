import { renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';

import { createApiClient } from '@decksmith/api-client';
import { server } from '@decksmith/test-utils/server';
import { createQueryWrapper } from '@decksmith/test-utils/query-wrapper';

import { ApiClientProvider } from '../../context/context.js';
import { useCardKeywords } from './use-card-keywords.js';

const BASE_URL = 'http://localhost:3000';

const keywordsResponse = ['Flying', 'Trample'];

function createWrapper() {
  const QueryWrapper = createQueryWrapper();
  const apiClient = createApiClient(BASE_URL);
  return ({ children }: { children: ReactNode }) => (
    <QueryWrapper>
      <ApiClientProvider client={apiClient}>{children}</ApiClientProvider>
    </QueryWrapper>
  );
}

describe('useCardKeywords', () => {
  it('returns the keywords list on success', async () => {
    server.use(
      http.get(`${BASE_URL}/api/v1/cards/keywords`, () => HttpResponse.json(keywordsResponse))
    );

    const { result } = renderHook(() => useCardKeywords(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(['Flying', 'Trample']);
    expect(result.current.errorCode).toBeUndefined();
  });

  it('returns an empty list without error when there are no keywords', async () => {
    server.use(http.get(`${BASE_URL}/api/v1/cards/keywords`, () => HttpResponse.json([])));

    const { result } = renderHook(() => useCardKeywords(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual([]);
  });

  it('surfaces the error state when the request fails', async () => {
    server.use(
      http.get(`${BASE_URL}/api/v1/cards/keywords`, () => HttpResponse.json(null, { status: 500 }))
    );

    const { result } = renderHook(() => useCardKeywords(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(result.current.data).toBeUndefined();
  });
});
