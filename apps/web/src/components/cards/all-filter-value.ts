/**
 * The sentinel a single-select filter's ToggleGroup uses for its explicit "All" option — i.e.
 * "no filter". It is not a real filter value: the picker maps it to the cleared state (an empty
 * string or `undefined`) and back, instead of a bare `'all'` literal.
 */
export const ALL_FILTER_VALUE = 'all';
