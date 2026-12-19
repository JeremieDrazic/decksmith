import { act, useState } from 'react';
import { describe, it, expect } from 'vitest';
import { renderPrototypeHook } from './render-prototype-hook.test-utils';
describe('renderPrototypeHook', () => {
  it('exposes state updates after a React act', () => {
    const { result } = renderPrototypeHook(() => useState(1));
    act(() => result.current[1](2));
    expect(result.current[0]).toBe(2);
  });
  it('rerenders with replacement props', () => {
    const { result, rerender } = renderPrototypeHook(({ value }: { value: number }) => value * 2, {
      initialProps: { value: 2 },
    });
    expect(result.current).toBe(4);
    rerender({ value: 3 });
    expect(result.current).toBe(6);
  });
  it('removes its mounted container when explicitly unmounted', () => {
    const before = document.body.children.length;
    const { unmount } = renderPrototypeHook(() => true);
    expect(document.body.children.length).toBe(before + 1);
    unmount();
    expect(document.body.children.length).toBe(before);
  });
});
