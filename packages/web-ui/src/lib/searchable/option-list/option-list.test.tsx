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

function renderList(items: SearchOption[], multiple = false, value: SearchOption[] = []) {
  const list = <OptionList emptyMessage="No matches" controlSize="md" label="Edition" />;
  return render(
    multiple ? (
      <Combobox.Root items={items} inline open multiple defaultValue={value}>
        {list}
      </Combobox.Root>
    ) : (
      <Combobox.Root items={items} inline open defaultValue={value.at(0) ?? null}>
        {list}
      </Combobox.Root>
    )
  );
}

/** The trailing check slot of an option: the last child, decorative. */
function checkSlot(option: HTMLElement | undefined) {
  const slot = option?.lastElementChild;
  expect(slot?.getAttribute('aria-hidden')).toBe('true');
  return slot;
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

  it.each([false, true])(
    'shows a trailing check on the selected option only (multiple: %s)',
    (multiple) => {
      const [first, second] = renderList(OPTIONS, multiple, OPTIONS.slice(0, 1)).getAllByRole(
        'option'
      );
      expect(checkSlot(first)?.querySelector('svg')).not.toBeNull();
      expect(checkSlot(second)?.querySelector('svg')).toBeNull();
    }
  );

  it('never draws a checkbox box when several can be chosen', () => {
    const [first] = renderList(OPTIONS, true).getAllByRole('option');
    expect(first?.querySelector('.rounded-sm')).toBeNull();
  });

  it('leads with the option icon, before the label and the check', () => {
    const icon = <svg data-testid="set-icon" />;
    const view = renderList([{ value: 'fdn', label: 'Foundations', icon }], true);
    const [option] = view.getAllByRole('option');
    expect(option?.firstElementChild).toBe(view.getByTestId('set-icon'));
  });

  it('renders groups under their label, as named groups', () => {
    const groups = [
      { value: 'Evergreen', items: OPTIONS.slice(0, 1) },
      { value: 'All editions', items: OPTIONS.slice(1) },
    ];
    const view = render(
      <Combobox.Root items={groups} inline open multiple defaultValue={[]}>
        <OptionList emptyMessage="No matches" controlSize="md" label="Edition" />
      </Combobox.Root>
    );
    const evergreen = view.getByRole('group', { name: 'Evergreen' });
    expect(evergreen.querySelectorAll('[role="option"]')).toHaveLength(1);
    expect(view.getByRole('group', { name: 'All editions' }).textContent).toContain(
      'Commander Masters'
    );
  });
});
