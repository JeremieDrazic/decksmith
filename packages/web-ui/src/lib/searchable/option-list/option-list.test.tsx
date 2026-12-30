import { Combobox } from '@base-ui/react/combobox';
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import type { SearchOption } from '../search-option.types';
import { OptionList } from './option-list';
import { stubLayout } from '../__fixtures__/stub-layout';

stubLayout();

afterEach(cleanup);

const OPTIONS: SearchOption[] = [
  { value: 'fdn', label: 'Foundations' },
  { value: 'cmm', label: 'Commander Masters' },
];

function renderList(items: SearchOption[], multiple = false, value: SearchOption[] = []) {
  const list = (
    <OptionList
      emptyMessage="No matches"
      controlSize="md"
      label="Edition"
      virtualizerRef={{ current: null }}
    />
  );
  return render(
    multiple ? (
      <Combobox.Root items={items} virtualized inline open multiple defaultValue={value}>
        {list}
      </Combobox.Root>
    ) : (
      <Combobox.Root items={items} virtualized inline open defaultValue={value.at(0) ?? null}>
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

  it('leaves scrolling to its container', () => {
    // A contained scroller that cannot scroll still blocks touch scroll from reaching the sheet
    // around an inline list; only the height-bound popup list scrolls, by its own classes.
    const list = renderList(OPTIONS).getByRole('listbox');
    expect(list.className).not.toMatch(/overflow-|overscroll-/);
  });
  it('heads a run of grouped options once, hidden from assistive technology', () => {
    const group = { key: 'dsk', label: 'Duskmourn', detail: '2024' };
    const view = renderList([
      { value: 'dsk', label: 'Duskmourn', group },
      { value: 'dsc', label: 'Duskmourn Commander', group },
    ]);
    const headings = view.container.querySelectorAll('[data-slot=option-group-heading]');
    expect(headings).toHaveLength(1);
    expect(headings[0]?.getAttribute('aria-hidden')).toBe('true');
    expect(headings[0]?.textContent).toBe('Duskmourn2024');
    // Headings are not options: Base UI still counts two.
    expect(
      view.getAllByRole('option').map((option) => option.getAttribute('aria-posinset'))
    ).toEqual(['1', '2']);
  });

  it('shows an option detail after its label, before the check', () => {
    const [option] = renderList([
      { value: 'fdn', label: 'Foundations', detail: '2024' },
    ]).getAllByRole('option');
    expect(option?.textContent).toBe('Foundations2024');
    expect(option?.lastElementChild?.getAttribute('aria-hidden')).toBe('true');
  });
});
