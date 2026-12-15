import { act } from 'react';
import { renderPrototypeHook as renderHook } from '../render-prototype-hook.test-utils';
import { describe, it, expect, vi } from 'vitest';
import { useBrowserController } from './use-browser-controller';
vi.mock('@decksmith/web-ui', () => ({
  useMediaQuery: () => true,
  BREAKPOINTS: { md: '(min-width:768px)' },
}));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
describe('useBrowserController', () => {
  it('starts on the requested view with a full first page', () => {
    const { result } = renderHook(() => useBrowserController({ initialView: 'list' }));
    expect(result.current.view).toBe('list');
    expect(result.current.visibleResults).toHaveLength(12);
  });
  it('resets pagination when a criterion changes', () => {
    const { result } = renderHook(() => useBrowserController({}));
    act(() => result.current.setPage(2));
    act(() => result.current.setFilters({ ...result.current.filters, query: 'Sol Ring' }));
    expect(result.current.page).toBe(1);
    expect(result.current.results.map((card) => card.name)).toEqual(['Sol Ring']);
  });
  it('toggles saved cards without mutating the prior set', () => {
    const { result } = renderHook(() => useBrowserController({}));
    const previous = result.current.savedIds;
    act(() => result.current.toggleSaved('card'));
    expect(previous.has('card')).toBe(false);
    expect(result.current.savedIds.has('card')).toBe(true);
    act(() => result.current.toggleSaved('card'));
    expect(result.current.savedIds.has('card')).toBe(false);
  });
});
