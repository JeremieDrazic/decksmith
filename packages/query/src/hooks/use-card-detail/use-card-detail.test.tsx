import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import { type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';

import { createApiClient } from '@decksmith/api-client';
import { server } from '@decksmith/test-utils/server';

import { ApiClientProvider } from '../../context/context.js';
import { useCardDetail } from './use-card-detail.js';

const BASE_URL = 'http://localhost:3000';
const USER_ID = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  const apiClient = createApiClient(BASE_URL);

  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <ApiClientProvider client={apiClient}>{children}</ApiClientProvider>
    </QueryClientProvider>
  );

  return { queryClient, wrapper };
}

describe('useCardDetail', () => {
  it('fetches the selected card without merging finishes across cards', async () => {
    const card = {
      oracleId: USER_ID,
      name: 'Test card',
      prints: [{ finishes: ['nonfoil'], promoTypes: [] }],
    };
    server.use(http.get(`${BASE_URL}/api/v1/cards/${USER_ID}`, () => HttpResponse.json(card)));
    const { wrapper } = createWrapper();
    const { result } = renderHook(() => useCardDetail(USER_ID), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(card);
  });
  it('exposes a failed card request to the page', async () => {
    server.use(
      http.get(`${BASE_URL}/api/v1/cards/${USER_ID}`, () => HttpResponse.json({}, { status: 404 }))
    );
    const { wrapper } = createWrapper();
    const { result } = renderHook(() => useCardDetail(USER_ID), { wrapper });
    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
