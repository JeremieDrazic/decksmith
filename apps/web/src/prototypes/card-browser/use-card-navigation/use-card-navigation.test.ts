import { describe, it, expect, vi, afterEach } from 'vitest';
import { renderPrototypeHook as renderHook } from '../render-prototype-hook.test-utils';
import { useCardNavigation } from './use-card-navigation';
import { prototypeCards } from '../prototype-cards';
const card = (() => {
  const fixture = prototypeCards[0];
  if (!fixture) throw new Error('Missing fixture');
  return fixture;
})();
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  Reflect.deleteProperty(document, 'startViewTransition');
});
function setup() {
  vi.stubGlobal('CSS', { escape: (value: string) => value });
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  const scroll = vi.spyOn(globalThis, 'scrollTo').mockImplementation(() => undefined);
  const button = document.createElement('button');
  button.dataset['cardId'] = card.oracleId;
  button.append(document.createElement('img'));
  document.body.append(button);
  return { button, scroll };
}
describe('useCardNavigation', () => {
  it('opens a detail without requiring view-transition support', () => {
    const { button, scroll } = setup(),
      select = vi.fn();
    const { result } = renderHook(() => useCardNavigation(select));
    result.current.openCard(card);
    expect(select).toHaveBeenCalledWith(card);
    expect(scroll).toHaveBeenCalledWith({ top: 0 });
    button.remove();
  });
  it('restores the originating result focus when returning', () => {
    const { button } = setup(),
      select = vi.fn(),
      focus = vi.spyOn(button, 'focus');
    const { result } = renderHook(() => useCardNavigation(select));
    result.current.openCard(card);
    result.current.backToResults();
    expect(select).toHaveBeenLastCalledWith(null);
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
    button.remove();
  });
  it('skips an active transition on unmount', () => {
    const { button } = setup(),
      skipTransition = vi.fn();
    const transition = {
      ready: Promise.resolve(),
      finished: new Promise(() => undefined),
      skipTransition,
    };
    Object.defineProperty(document, 'startViewTransition', {
      configurable: true,
      value: (update: () => void) => {
        update();
        return transition;
      },
    });
    const { result, unmount } = renderHook(() => useCardNavigation(vi.fn()));
    result.current.openCard(card);
    unmount();
    expect(skipTransition).toHaveBeenCalled();
    button.remove();
  });
});
