import { CaseSensitive, Gem, Shapes, LibraryBig, Copy, Layers, Coins, Check } from 'lucide-react';
import type { BrowserFilters } from './card-browser.types';
export const SORT_ICONS = {
  name: CaseSensitive,
  cmc: Gem,
  type: Shapes,
  set: LibraryBig,
  owned: Check,
  proxies: Copy,
  decks: Layers,
  price: Coins,
} satisfies Record<BrowserFilters['sort'], typeof Coins>;
