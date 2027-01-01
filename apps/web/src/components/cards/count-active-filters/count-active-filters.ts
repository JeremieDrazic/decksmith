import type { CardFilters } from '../card-filters.types';

/**
 * Counts the active filters, as the Filters button announces them. A choice of several values
 * (colours, rarities, formats, editions, finishes, keywords) counts each value; a single
 * criterion (colour identity, card type, Oracle text, the mana-value range) counts once.
 *
 * @param filters - The filter state.
 * @returns The number of active filters; 0 when nothing is filtered.
 */
export function countActiveFilters(filters: CardFilters): number {
  const hasManaFilter = filters.cmcMin !== undefined || filters.cmcMax !== undefined;
  return (
    filters.colors.length +
    (filters.identity.length > 0 ? 1 : 0) +
    (filters.cardType && filters.cardType.length > 0 ? 1 : 0) +
    (filters.oracle ? 1 : 0) +
    filters.rarities.length +
    (hasManaFilter ? 1 : 0) +
    (filters.formats ?? []).length +
    filters.sets.length +
    (filters.finishes ?? []).length +
    (filters.keywords?.length ?? 0)
  );
}
