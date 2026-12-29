import type { CardFilters } from './card-filters.types';

/**
 * Whether no browse filter is active — the structural counterpart of the active-filter
 * chip group's presence: `ActiveFilterChips` renders nothing when this is `true`, and the
 * route uses it to tell a chip removal that merely clears one dimension from one that
 * empties the whole group (the latter unmounts the group, so focus must be moved
 * deliberately rather than falling to `document.body`, WCAG 2.4.3).
 *
 * Purely structural: it mirrors the component's own emptiness test (no labels, no `t`), so
 * the two can never drift. Optional arrays (finishes, …) count as empty when absent; the
 * always-rendered multi-selects (`colors`, `identity`, `sets`) use `[]`; `cardType` and
 * `keywords` are optional arrays; a mana-value filter is any defined bound.
 *
 * @param filters - The UI filter state.
 * @returns `true` when every dimension is at its empty value.
 */
export function isCardFiltersEmpty(filters: CardFilters): boolean {
  return (
    filters.colors.length === 0 &&
    filters.identity.length === 0 &&
    (filters.cardType?.length ?? 0) === 0 &&
    (filters.oracle === undefined || filters.oracle === '') &&
    filters.rarities.length === 0 &&
    filters.cmcMin === undefined &&
    filters.cmcMax === undefined &&
    (filters.formats ?? []).length === 0 &&
    filters.sets.length === 0 &&
    (filters.finishes ?? []).length === 0 &&
    (filters.keywords?.length ?? 0) === 0
  );
}
