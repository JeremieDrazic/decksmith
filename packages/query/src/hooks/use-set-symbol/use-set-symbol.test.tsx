import { renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';

import { createApiClient } from '@decksmith/api-client';
import { server } from '@decksmith/test-utils/server';
import { createQueryWrapper } from '@decksmith/test-utils/query-wrapper';

import { ApiClientProvider } from '../../context/context.js';
import { useSetSymbol } from './use-set-symbol.js';

const BASE_URL = 'http://localhost:3000';
const SYMBOL_URL = `${BASE_URL}/api/v1/cards/sets/dsk/symbol`;
const VERSION = '3f2a9c1b07de';
const SYMBOL = { viewBox: '0 0 32 32', paths: [{ d: 'M0 0h32v32z', evenOdd: true }] };

function createWrapper() {
  const QueryWrapper = createQueryWrapper();
  const apiClient = createApiClient(BASE_URL);
  return ({ children }: { children: ReactNode }) => (
    <QueryWrapper>
      <ApiClientProvider client={apiClient}>{children}</ApiClientProvider>
    </QueryWrapper>
  );
}

describe('useSetSymbol', () => {
  it('returns the symbol of the set', async () => {
    server.use(http.get(SYMBOL_URL, () => HttpResponse.json(SYMBOL)));

    const { result } = renderHook(() => useSetSymbol('dsk', VERSION), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(SYMBOL);
  });

  it('asks once for two readers of the same symbol, and keeps it', async () => {
    let requests = 0;
    server.use(
      http.get(SYMBOL_URL, () => {
        requests += 1;
        return HttpResponse.json(SYMBOL);
      })
    );
    const wrapper = createWrapper();

    const first = renderHook(() => useSetSymbol('dsk', VERSION), { wrapper });
    await waitFor(() => expect(first.result.current.isSuccess).toBe(true));
    first.unmount();
    const second = renderHook(() => useSetSymbol('dsk', VERSION), { wrapper });

    // Kept after its last reader left: the second reader has it on its first render.
    expect(second.result.current.data).toEqual(SYMBOL);
    expect(requests).toBe(1);
  });

  it('asks for nothing when the set has no symbol', async () => {
    let requests = 0;
    server.use(
      http.get(SYMBOL_URL, () => {
        requests += 1;
        return HttpResponse.json(SYMBOL);
      })
    );

    const { result } = renderHook(() => useSetSymbol('dsk', null), { wrapper: createWrapper() });
    await new Promise((resolve) => {
      setTimeout(resolve, 20);
    });

    expect(result.current.fetchStatus).toBe('idle');
    expect(result.current.data).toBeUndefined();
    expect(requests).toBe(0);
  });

  it('ends in error, without asking again, when the request fails', async () => {
    let requests = 0;
    server.use(
      http.get(SYMBOL_URL, () => {
        requests += 1;
        return HttpResponse.json(null, { status: 404 });
      })
    );

    const { result } = renderHook(() => useSetSymbol('dsk', VERSION), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(result.current.data).toBeUndefined();
    expect(requests).toBe(1);
  });

  it('keeps a failure for the next reader, which neither asks again nor goes back to pending', async () => {
    let requests = 0;
    server.use(
      http.get(SYMBOL_URL, () => {
        requests += 1;
        return HttpResponse.json(null, { status: 404 });
      })
    );
    const wrapper = createWrapper();

    const first = renderHook(() => useSetSymbol('dsk', VERSION), { wrapper });
    await waitFor(() => expect(first.result.current.isError).toBe(true));
    first.unmount();
    // A row of a virtual list scrolled out and back: a new reader of the same symbol.
    const second = renderHook(() => useSetSymbol('dsk', VERSION), { wrapper });

    expect(second.result.current.isError).toBe(true);
    expect(second.result.current.isPending).toBe(false);
    await new Promise((resolve) => {
      setTimeout(resolve, 20);
    });
    expect(requests).toBe(1);
  });
});
