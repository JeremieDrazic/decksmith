import type { SearchOption } from '../search-option.types';

/**
 * Whether a searchable option matches a search draft: case-insensitive, on its label and its key
 * (so an edition is found by name or by code).
 */
export function matchesOption(option: SearchOption, query: string): boolean {
  return `${option.label} ${option.value}`
    .toLocaleLowerCase()
    .includes(query.trim().toLocaleLowerCase());
}
