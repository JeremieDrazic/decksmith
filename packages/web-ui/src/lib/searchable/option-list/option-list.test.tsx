import { Combobox } from '@base-ui/react/combobox';
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import type { SearchOption } from '../search-option.types';
import { OptionList } from './option-list';

afterEach(cleanup);

const OPTIONS: SearchOption[] = [
  { value: 'fdn', label: 'Foundations' },
  { value: 'cmm', label: 'Commander Masters' },
];

function renderList(items: SearchOption[], multiple = false) {
  return render(
    <Combobox.Root items={items} inline open multiple={multiple}>
      <OptionList emptyMessage="No matches" controlSize="md" multiple={multiple} label="Edition" />
    </Combobox.Root>
  );
}

describe('OptionList', () => {
  it('renders each option in a listbox named by its label', () => {
    const view = renderList(OPTIONS);
    expect(view.getByRole('listbox', { name: 'Edition' })).toBeTruthy();
    expect(view.getAllByRole('option').map((option) => option.textContent)).toEqual([
      'Foundations',
      'Commander Masters',
    ]);
  });

  it('announces the empty message when nothing matches', () => {
    const view = renderList([]);
    expect(view.queryAllByRole('option')).toHaveLength(0);
    expect(view.getByRole('status').textContent).toContain('No matches');
  });

  it('gives each option a decorative checkbox box when several can be chosen', () => {
    const view = renderList(OPTIONS, true);
    const [first] = view.getAllByRole('option');
    expect(first?.querySelector('[aria-hidden="true"].rounded-sm')).not.toBeNull();
  });

  it('marks a single choice with a trailing check instead of a checkbox box', () => {
    const [first] = renderList(OPTIONS).getAllByRole('option');
    expect(first?.querySelector('.rounded-sm')).toBeNull();
  });
});
