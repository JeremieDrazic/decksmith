import type { SearchOption } from '@decksmith/web-ui';

/**
 * The options of a picker, plus one stand-in option per selected value the list lacks: a value
 * read from the URL before the list has loaded, or one the list does not know. The chip and the
 * row of such a value then stay labelled.
 *
 * When nothing is missing it returns `listed` itself, not a copy: the picker's list keeps its
 * identity from one selection to the next, so it does not re-process every option on each pick.
 *
 * @param listed - The options built from the loaded list.
 * @param selected - The selected values.
 * @param toOption - Builds the stand-in option of a value the list lacks.
 * @returns `listed`, or `listed` followed by the stand-in options.
 */
export function withSelectedOptions(
  listed: SearchOption[],
  selected: string[],
  toOption: (value: string) => SearchOption
): SearchOption[] {
  const known = new Set(listed.map((option) => option.value));
  const missing = selected.filter((value) => !known.has(value));
  return missing.length === 0 ? listed : [...listed, ...missing.map((value) => toOption(value))];
}
