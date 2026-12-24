import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useDebouncedCallback } from './use-debounced-callback';

describe('useDebouncedCallback', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('runs the callback once, with the last arguments, after the quiet window', () => {
    const fn = vi.fn();
    const { result } = renderHook(() => useDebouncedCallback(fn, 300));

    act(() => {
      result.current('a');
      result.current('b');
      result.current('c');
    });
    // Still within the window: nothing has run yet.
    expect(fn).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(fn).toHaveBeenCalledExactlyOnceWith('c');
  });

  it('does not run if the timer has not elapsed', () => {
    const fn = vi.fn();
    const { result } = renderHook(() => useDebouncedCallback(fn, 300));

    act(() => {
      result.current('x');
      vi.advanceTimersByTime(299);
    });
    expect(fn).not.toHaveBeenCalled();
  });

  it('cancels a pending call when the component unmounts', () => {
    const fn = vi.fn();
    const { result, unmount } = renderHook(() => useDebouncedCallback(fn, 300));

    act(() => {
      result.current('late');
    });
    unmount();
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(fn).not.toHaveBeenCalled();
  });
});
