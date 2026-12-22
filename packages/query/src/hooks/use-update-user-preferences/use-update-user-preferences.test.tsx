import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import { type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';

import { createApiClient } from '@decksmith/api-client';
import { server } from '@decksmith/test-utils/server';
import { buildUserPreferences } from '@decksmith/test-utils/factories/preferences';

import { ApiClientProvider } from '../../context/context.js';
import { userPreferencesKeys } from '../use-user-preferences/use-user-preferences.js';
import { useUpdateUserPreferences } from './use-update-user-preferences.js';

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

describe('useUpdateUserPreferences', () => {
  it('updates the shared account cache with confirmed viewer preferences', async () => {
    const saved = buildUserPreferences({ cardViewer: { automatic: true, interaction: 'hover' } });
    server.use(
      http.patch(`${BASE_URL}/api/v1/users/${USER_ID}/preferences`, () => HttpResponse.json(saved))
    );
    const { wrapper, queryClient } = createWrapper();
    const { result } = renderHook(() => useUpdateUserPreferences(USER_ID), { wrapper });
    act(() => result.current.mutate({ cardViewer: saved.cardViewer }));
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(queryClient.getQueryData(userPreferencesKeys.detail(USER_ID))).toEqual(saved);
  });
  it('keeps confirmed preferences on a rejected save', async () => {
    server.use(
      http.patch(`${BASE_URL}/api/v1/users/${USER_ID}/preferences`, () =>
        HttpResponse.json({}, { status: 500 })
      )
    );
    const { wrapper, queryClient } = createWrapper();
    const original = buildUserPreferences();
    queryClient.setQueryData(userPreferencesKeys.detail(USER_ID), original);
    const { result } = renderHook(() => useUpdateUserPreferences(USER_ID), { wrapper });
    act(() => result.current.mutate({ cardViewer: { automatic: true } }));
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(queryClient.getQueryData(userPreferencesKeys.detail(USER_ID))).toEqual(original);
  });
});
