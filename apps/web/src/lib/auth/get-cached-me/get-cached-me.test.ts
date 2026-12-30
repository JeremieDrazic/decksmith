import { QueryClient } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { getCachedMe } from './get-cached-me';

const USER = { id: 'u1', email: 'player@example.test' };

afterEach(() => {
  vi.useRealTimers();
});

describe('getCachedMe', () => {
  it('asks the server once, then reuses the user within a minute', async () => {
    const queryClient = new QueryClient();
    const fetchMe = vi.fn().mockResolvedValue(USER);
    await expect(getCachedMe(queryClient, fetchMe)).resolves.toEqual(USER);
    await expect(getCachedMe(queryClient, fetchMe)).resolves.toEqual(USER);
    expect(fetchMe).toHaveBeenCalledTimes(1);
  });

  it('asks again once the minute is over', async () => {
    vi.useFakeTimers();
    const queryClient = new QueryClient();
    const fetchMe = vi.fn().mockResolvedValue(USER);
    await getCachedMe(queryClient, fetchMe);
    vi.advanceTimersByTime(61_000);
    await getCachedMe(queryClient, fetchMe);
    expect(fetchMe).toHaveBeenCalledTimes(2);
  });

  it('never caches "signed out", so a sign-in is seen at once', async () => {
    const queryClient = new QueryClient();
    const fetchMe = vi.fn().mockResolvedValueOnce(null).mockResolvedValueOnce(USER);
    await expect(getCachedMe(queryClient, fetchMe)).resolves.toBeNull();
    await expect(getCachedMe(queryClient, fetchMe)).resolves.toEqual(USER);
  });

  it('forgets the user when the cache is cleared (sign-out)', async () => {
    const queryClient = new QueryClient();
    const fetchMe = vi.fn().mockResolvedValueOnce(USER).mockResolvedValueOnce(null);
    await getCachedMe(queryClient, fetchMe);
    queryClient.clear();
    await expect(getCachedMe(queryClient, fetchMe)).resolves.toBeNull();
  });
});
