/**
 * The sentinel a single-select filter's ToggleGroup uses for its explicit "All" option — i.e.
 * "no filter". It is not a real filter value: the picker maps it to the cleared state (an empty
 * string or `undefined`) and back. Shared so the rarity and finish pickers agree on one token
 * instead of each repeating the bare `'all'` literal.
 */
export const ALL_FILTER_VALUE = 'all';
