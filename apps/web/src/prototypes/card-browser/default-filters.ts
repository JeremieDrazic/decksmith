import type { BrowserFilters } from './card-browser.types';
export const DEFAULT_FILTERS: BrowserFilters = {
  query: '',
  colors: [],
  rarity: '',
  manaValue: '',
  manaOperator: 'eq',
  sort: 'name',
};
