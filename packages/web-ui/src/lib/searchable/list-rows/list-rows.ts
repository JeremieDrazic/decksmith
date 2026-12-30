import type { SearchOption, SearchOptionGroup } from '../search-option.types';

/** One rendered row of an option list: a group heading, or an option and its Base UI index. */
export type ListRow =
  | { kind: 'heading'; group: SearchOptionGroup }
  | { kind: 'option'; option: SearchOption; index: number };

/**
 * Lays the filtered options out as list rows, inserting a heading before each run of options of the
 * same group. A search keeps the order, so a sub-edition that matches still shows its group's
 * heading above it, for context.
 *
 * @param options - The filtered options, in list order.
 * @returns The rows, and for each option index the row it sits on.
 */
export function listRows(options: readonly SearchOption[]): {
  rows: ListRow[];
  rowOfOption: number[];
} {
  const rows: ListRow[] = [];
  const rowOfOption: number[] = [];
  let currentGroup: string | undefined;
  for (const [index, option] of options.entries()) {
    if (option.group && option.group.key !== currentGroup) {
      rows.push({ kind: 'heading', group: option.group });
    }
    currentGroup = option.group?.key;
    rowOfOption.push(rows.length);
    rows.push({ kind: 'option', option, index });
  }
  return { rows, rowOfOption };
}
