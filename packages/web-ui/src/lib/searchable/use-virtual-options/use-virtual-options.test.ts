import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { OptionVirtualizer } from '../option-virtualizer.types';
import { useVirtualOptions } from './use-virtual-options';

const OPTION = { value: 'fdn', label: 'Foundations' };

/** A virtualizer stand-in: only what the highlight handler reads and calls. */
function fakeVirtualizer(count: number) {
  return { options: { count }, scrollToIndex: vi.fn() };
}

function highlight(
  result: ReturnType<typeof useVirtualOptions>,
  details: { reason: 'keyboard' | 'pointer' | 'none'; index: number },
  item: typeof OPTION | undefined = OPTION
) {
  // Only reason and index are read; the rest of Base UI's event details is irrelevant here.
  result.root.onItemHighlighted?.(item, details as never);
}

describe('useVirtualOptions', () => {
  it('marks the Root virtualized', () => {
    const { result } = renderHook(() => useVirtualOptions());
    expect(result.current.root.virtualized).toBe(true);
  });

  it('scrolls the list to an option highlighted on open', async () => {
    const { result } = renderHook(() => useVirtualOptions());
    const virtualizer = fakeVirtualizer(900);
    result.current.virtualizerRef.current = virtualizer as unknown as OptionVirtualizer;
    highlight(result.current, { reason: 'none', index: 420 });
    await Promise.resolve();
    expect(virtualizer.scrollToIndex).toHaveBeenCalledWith(420, { align: 'end' });
  });

  it('never scrolls under the pointer', async () => {
    const { result } = renderHook(() => useVirtualOptions());
    const virtualizer = fakeVirtualizer(900);
    result.current.virtualizerRef.current = virtualizer as unknown as OptionVirtualizer;
    highlight(result.current, { reason: 'pointer', index: 899 });
    await Promise.resolve();
    expect(virtualizer.scrollToIndex).not.toHaveBeenCalled();
  });

  it('ignores a cleared highlight, and a list not mounted yet', () => {
    const { result } = renderHook(() => useVirtualOptions());
    expect(() => highlight(result.current, { reason: 'none', index: 0 })).not.toThrow();
    const virtualizer = fakeVirtualizer(3);
    result.current.virtualizerRef.current = virtualizer as unknown as OptionVirtualizer;
    highlight(result.current, { reason: 'none', index: -1 }, undefined);
    expect(virtualizer.scrollToIndex).not.toHaveBeenCalled();
  });
});
