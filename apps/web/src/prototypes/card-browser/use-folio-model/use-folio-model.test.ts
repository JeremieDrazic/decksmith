import { act } from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { renderPrototypeHook as renderHook } from '../render-prototype-hook.test-utils';
import { useFolioModel } from './use-folio-model';
import { prototypeCards } from '../prototype-cards';
vi.mock('@decksmith/web-ui', () => ({
  useMediaQuery: () => true,
  BREAKPOINTS: { lg: '(min-width:1024px)' },
}));
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'fr' } }),
}));
afterEach(() => vi.unstubAllGlobals());
const card = prototypeCards[0];
if (!card) throw new Error('Missing fixture');
describe('useFolioModel', () => {
  it('retries the detail without altering the edition state', () => {
    const { result } = renderHook(() =>
      useFolioModel({ card, onBack: vi.fn(), detailState: 'error', editionsState: 'empty' })
    );
    expect(result.current.currentState).toBe('error');
    act(() => result.current.setDetailRetried(true));
    expect(result.current.currentState).toBe('ready');
    act(() => result.current.setEditionsOpen(true));
    expect(result.current.currentState).toBe('empty');
  });
  it('focuses the edition heading after it becomes active', () => {
    const { result } = renderHook(() =>
      useFolioModel({ card, onBack: vi.fn(), detailState: 'ready', editionsState: 'ready' })
    );
    const title = document.createElement('div');
    const focus = vi.spyOn(title, 'focus');
    result.current.editionHeading.current = title;
    act(() => result.current.setEditionsOpen(true));
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
  });
  it('restores edition-link focus and its previous scroll position', () => {
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      callback(0);
      return 1;
    });
    const scroll = vi.spyOn(globalThis, 'scrollTo').mockImplementation(() => undefined);
    const { result } = renderHook(() =>
      useFolioModel({ card, onBack: vi.fn(), detailState: 'ready', editionsState: 'ready' })
    );
    const link = document.createElement('a'),
      focus = vi.spyOn(link, 'focus');
    result.current.printLink.current = link;
    result.current.editionScroll.current = 128;
    act(() => result.current.setEditionsOpen(true));
    act(() => result.current.closeEditions());
    expect(result.current.editionsOpen).toBe(false);
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(scroll).toHaveBeenCalledWith({ top: 128 });
    scroll.mockRestore();
  });
});
