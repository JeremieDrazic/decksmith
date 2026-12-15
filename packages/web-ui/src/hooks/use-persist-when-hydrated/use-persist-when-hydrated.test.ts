import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { usePersistWhenHydrated } from './use-persist-when-hydrated';

describe('usePersistWhenHydrated', () => {
  it('persists the value once hydrated', () => {
    const persist = vi.fn();

    renderHook(() => usePersistWhenHydrated('a', persist, true));

    expect(persist).toHaveBeenCalledTimes(1);
    expect(persist).toHaveBeenCalledWith('a');
  });

  it('does not persist before hydration', () => {
    const persist = vi.fn();

    renderHook(() => usePersistWhenHydrated('a', persist, false));

    expect(persist).not.toHaveBeenCalled();
  });

  it('re-persists only when the value changes', () => {
    const persist = vi.fn();
    const { rerender } = renderHook(({ value }) => usePersistWhenHydrated(value, persist, true), {
      initialProps: { value: 'a' },
    });

    rerender({ value: 'a' }); // same value → no extra write
    expect(persist).toHaveBeenCalledTimes(1);

    rerender({ value: 'b' }); // changed → one more write
    expect(persist).toHaveBeenCalledTimes(2);
    expect(persist).toHaveBeenLastCalledWith('b');
  });

  it('persists a value that became available only after hydration flipped', () => {
    const persist = vi.fn();
    const { rerender } = renderHook(
      ({ hydrated }) => usePersistWhenHydrated('a', persist, hydrated),
      { initialProps: { hydrated: false } }
    );

    expect(persist).not.toHaveBeenCalled();

    rerender({ hydrated: true });
    expect(persist).toHaveBeenCalledTimes(1);
    expect(persist).toHaveBeenCalledWith('a');
  });
});
