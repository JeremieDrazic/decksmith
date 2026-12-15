import { act } from 'react';
import { renderPrototypeHook as renderHook } from '../render-prototype-hook.test-utils';
import { describe, it, expect, vi } from 'vitest';
import { useCardResultsModel } from './use-card-results-model';
import { prototypeCards } from '../prototype-cards';
import type { CardResultsProps } from '../card-browser.types';
vi.mock('@decksmith/web-ui', () => ({
  useMediaQuery: () => true,
  BREAKPOINTS: { md: '(min-width:768px)' },
}));
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'fr' } }),
}));
const card = prototypeCards[0];
if (!card) throw new Error('Missing fixture');
const props: CardResultsProps = {
  cards: [card],
  savedIds: new Set(),
  toggleSaved: vi.fn(),
  view: 'gallery',
  auraStyle: 'panel',
  smokeStyle: 'incense',
  onSelect: vi.fn(),
  sort: 'name',
  descending: false,
  onSort: vi.fn(),
};
describe('useCardResultsModel', () => {
  it('disables the shader during loading even when requested', () => {
    const { result } = renderHook(() =>
      useCardResultsModel({ ...props, auraStyle: 'ribbon', loading: true })
    );
    expect(result.current.smoke).toBe(false);
  });
  it('keeps focus within the same tile before releasing atmosphere', () => {
    const { result } = renderHook(() => useCardResultsModel(props));
    const tile = document.createElement('li'),
      child = document.createElement('button');
    tile.append(child);
    act(() => result.current.enterMist({ currentTarget: tile }, card));
    act(() =>
      result.current.blurMist({
        currentTarget: tile,
        relatedTarget: child,
      })
    );
    expect(result.current.mist?.target).toBe(tile);
    act(() =>
      result.current.blurMist({
        currentTarget: tile,
        relatedTarget: null,
      })
    );
    expect(result.current.mist).toBeNull();
  });
  it('distinguishes an unknown price from a real zero in EUR', () => {
    const { result } = renderHook(() => useCardResultsModel(props));
    expect(result.current.price({ ...card, price: null })).toBe('cardBrowser.unknownPrice');
    expect(result.current.price({ ...card, price: '0' })).toContain('0,00');
  });
});
