import type { BrowserFilters } from './card-browser.types';
export const SORTS = [
  'name',
  'cmc',
  'type',
  'set',
  'owned',
  'proxies',
  'decks',
  'price',
] as const satisfies readonly BrowserFilters['sort'][];
