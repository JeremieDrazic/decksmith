import { Combobox } from '@base-ui/react/combobox';
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { InlineSearchList } from './inline-search-list';
import { stubLayout } from '../__fixtures__/stub-layout';

stubLayout();

afterEach(cleanup);

const OPTIONS = [{ value: 'fdn', label: 'Foundations' }];

function renderInline(options = OPTIONS, multiple = false) {
  return render(
    <Combobox.Root items={options} multiple={multiple} inline open>
      <InlineSearchList
        id="edition"
        label="Edition"
        searchLabel="Search editions"
        emptyMessage="No matches"
        controlSize="lg"
        virtualizerRef={{ current: null }}
      />
    </Combobox.Root>
  );
}

describe('InlineSearchList', () => {
  it('renders the search field, named after the choice, above the named list, with no popup', () => {
    const view = renderInline();
    const search = view.getByRole('combobox', { name: 'Edition Search editions' });
    const list = view.getByRole('listbox', { name: 'Edition' });
    expect(search.id).toBe('edition');
    expect(search.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(view.queryByRole('dialog')).toBeNull();
  });

  it('announces the empty message when there are no options', () => {
    const view = renderInline([]);
    expect(view.getByRole('status').textContent).toContain('No matches');
    expect(view.queryAllByRole('option')).toHaveLength(0);
  });

  it("exposes the Root's multiple mode on the list", () => {
    const view = renderInline(OPTIONS, true);
    expect(view.getByRole('listbox').getAttribute('aria-multiselectable')).toBe('true');
  });

  it('lets only the list scroll: it takes the remaining height, in its own well', () => {
    const view = renderInline();
    const list = view.getByRole('listbox', { name: 'Edition' });
    expect(list.className).toContain('overflow-y-auto');
    expect(list.className).toContain('flex-1');
  });
});
