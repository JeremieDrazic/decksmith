import type { SearchOption } from './search-option.types';

/**
 * A labelled run of options in a searchable selector's list, in Base UI's group shape: `value` is the
 * visible group label, `items` its options. Filtering applies inside each group.
 */
export type SearchOptionGroup = { value: string; items: SearchOption[] };
