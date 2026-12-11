import { createElement, StrictMode } from 'react';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';

import { act, cleanup, render, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useDocumentVisibility } from './use-document-visibility';

function VisibilityProbe() {
  return createElement('span', null, String(useDocumentVisibility()));
}

describe('useDocumentVisibility', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('returns true for a visible document', () => {
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');

    const { result } = renderHook(() => useDocumentVisibility());

    expect(result.current).toBe(true);
  });

  it('returns false when the document is already hidden at mount', () => {
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');

    const { result } = renderHook(() => useDocumentVisibility());

    expect(result.current).toBe(false);
  });

  it('reacts when the document is hidden and shown again', () => {
    const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
    const { result } = renderHook(() => useDocumentVisibility());

    act(() => {
      visibility.mockReturnValue('hidden');
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(result.current).toBe(false);

    act(() => {
      visibility.mockReturnValue('visible');
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(result.current).toBe(true);
  });

  it('removes its visibility listener on unmount', () => {
    const addListener = vi.spyOn(document, 'addEventListener');
    const removeListener = vi.spyOn(document, 'removeEventListener');
    const { unmount } = renderHook(() => useDocumentVisibility());
    const subscription = addListener.mock.calls.find(([event]) => event === 'visibilitychange');

    expect(subscription).toBeDefined();
    unmount();

    expect(removeListener).toHaveBeenCalledWith('visibilitychange', subscription?.[1]);
  });

  it('keeps reacting after StrictMode replays the subscription', () => {
    const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
    const { result } = renderHook(() => useDocumentVisibility(), { wrapper: StrictMode });

    act(() => {
      visibility.mockReturnValue('hidden');
      document.dispatchEvent(new Event('visibilitychange'));
    });

    expect(result.current).toBe(false);
  });

  it('renders on the server without reading document', () => {
    const visibility = vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => {
      throw new Error('Document visibility must not be read on the server');
    });

    expect(renderToStaticMarkup(createElement(VisibilityProbe))).toBe('<span>true</span>');
    expect(visibility).not.toHaveBeenCalled();
  });

  it('hydrates server markup in a hidden tab without a recoverable error', () => {
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    const container = document.createElement('div');
    container.innerHTML = renderToString(createElement(VisibilityProbe));
    const onRecoverableError = vi.fn();

    expect(container.textContent).toBe('true');

    render(createElement(VisibilityProbe), { container, hydrate: true, onRecoverableError });

    expect(container.textContent).toBe('false');
    expect(onRecoverableError).not.toHaveBeenCalled();
  });
});
