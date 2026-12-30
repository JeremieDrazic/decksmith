import { describe, expect, it } from 'vitest';

import type { SearchOption } from '../search-option.types';
import { listRows } from './list-rows';

const DSK = { key: 'dsk', label: 'Duskmourn', detail: '2024' };
const OPTIONS: SearchOption[] = [
  { value: 'fdn', label: 'Foundations', detail: '2024' },
  { value: 'dsk', label: 'Duskmourn', group: DSK },
  { value: 'dsc', label: 'Duskmourn Commander', group: DSK },
  { value: 'blb', label: 'Bloomburrow', detail: '2024' },
];

describe('listRows', () => {
  it('puts one heading before a run of grouped options, none before an ungrouped one', () => {
    const { rows } = listRows(OPTIONS);
    expect(
      rows.map((row) => (row.kind === 'heading' ? `# ${row.group.label}` : row.option.value))
    ).toEqual(['fdn', '# Duskmourn', 'dsk', 'dsc', 'blb']);
  });

  it('maps each option index to its row, past the headings', () => {
    expect(listRows(OPTIONS).rowOfOption).toEqual([0, 2, 3, 4]);
  });

  it('keeps the heading over a lone matching sub-edition', () => {
    const { rows } = listRows(OPTIONS.slice(2, 3));
    expect(rows[0]).toEqual({ kind: 'heading', group: DSK });
  });

  it('returns no rows for no options', () => {
    expect(listRows([])).toEqual({ rows: [], rowOfOption: [] });
  });
});
