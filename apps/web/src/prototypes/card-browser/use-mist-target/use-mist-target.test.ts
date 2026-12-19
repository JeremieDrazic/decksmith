import { renderPrototypeHook as renderHook } from '../render-prototype-hook.test-utils';
import { describe, it, expect, vi } from 'vitest';
import { useMistTarget } from './use-mist-target';
import type { SmokeStyle } from '../card-browser.types';
describe('useMistTarget', () => {
  it('waits for color elements to mount', () => {
    const update = vi.fn();
    renderHook(() =>
      useMistTarget({
        firstRef: { current: null },
        secondRef: { current: null },
        renderer: { current: { update } },
        target: null,
        colors: [],
        reduced: false,
        smokeStyle: 'incense',
      })
    );
    expect(update).not.toHaveBeenCalled();
  });
  it('reads the rendered mana colors and smoke style', () => {
    const first = document.createElement('span'),
      second = document.createElement('span'),
      target = document.createElement('li'),
      update = vi.fn();
    first.style.color = 'rgb(255, 0, 0)';
    second.style.color = 'rgb(0, 255, 0)';
    renderHook(() =>
      useMistTarget({
        firstRef: { current: first },
        secondRef: { current: second },
        renderer: { current: { update } },
        target,
        colors: ['R', 'G'],
        reduced: false,
        smokeStyle: 'incense',
      })
    );
    expect(update).toHaveBeenCalledWith(
      target,
      new Float32Array([1, 0, 0]),
      new Float32Array([0, 1, 0]),
      0
    );
  });
  it('updates the style and releases the active target', () => {
    const firstRef = { current: document.createElement('span') },
      secondRef = { current: document.createElement('span') },
      update = vi.fn(),
      renderer = { current: { update } };
    const { rerender } = renderHook(
      ({ target, style }: { target: HTMLElement | null; style: SmokeStyle }) =>
        useMistTarget({
          firstRef,
          secondRef,
          renderer,
          target,
          colors: ['U'],
          reduced: false,
          smokeStyle: style,
        }),
      {
        initialProps: {
          target: document.createElement('li') as HTMLElement | null,
          style: 'incense',
        },
      }
    );
    rerender({ target: null, style: 'arcane' });
    expect(update).toHaveBeenLastCalledWith(
      null,
      expect.any(Float32Array),
      expect.any(Float32Array),
      2
    );
  });
});
