import { renderPrototypeHook as renderHook } from '../render-prototype-hook.test-utils';
import { afterEach, describe, it, expect, vi } from 'vitest';
import { useMistRenderer } from './use-mist-renderer';
afterEach(() => vi.restoreAllMocks());
describe('useMistRenderer', () => {
  it('does not allocate GPU resources for reduced motion', () => {
    const canvas = document.createElement('canvas'),
      getContext = vi.spyOn(canvas, 'getContext');
    renderHook(() => useMistRenderer({ current: canvas }, true));
    expect(canvas.dataset['shaderState']).toBe('reduced');
    expect(getContext).not.toHaveBeenCalled();
  });
  it('gracefully skips an unavailable canvas', () => {
    const { result } = renderHook(() => useMistRenderer({ current: null }, false));
    expect(result.current.current).toBeNull();
  });
  it('keeps the renderer unavailable when WebGL is unsupported', () => {
    const canvas = document.createElement('canvas');
    document.createElement('div').append(canvas);
    vi.spyOn(canvas, 'getContext').mockReturnValue(null);
    const { result } = renderHook(() => useMistRenderer({ current: canvas }, false));
    expect(canvas.dataset['shaderState']).toBe('unsupported');
    expect(result.current.current).toBeNull();
  });
});
