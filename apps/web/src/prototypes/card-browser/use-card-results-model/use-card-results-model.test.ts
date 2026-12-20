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
  onSelect: vi.fn(),
  sort: 'name',
  descending: false,
  onSort: vi.fn(),
};
describe('useCardResultsModel', () => {
  it('derives compact and panel flags from the view and aura style', () => {
    const gallery = renderHook(() => useCardResultsModel(props));
    expect(gallery.result.current.compact).toBe(false);
    expect(gallery.result.current.panel).toBe(true);
    const compact = renderHook(() =>
      useCardResultsModel({ ...props, view: 'compact', auraStyle: 'ribbon' })
    );
    expect(compact.result.current.compact).toBe(true);
    expect(compact.result.current.panel).toBe(false);
  });
  it('distinguishes an unknown price from a real zero in EUR', () => {
    const { result } = renderHook(() => useCardResultsModel(props));
    expect(result.current.price({ ...card, price: null })).toBe('cardBrowser.unknownPrice');
    expect(result.current.price({ ...card, price: '0' })).toContain('0,00');
  });
});
