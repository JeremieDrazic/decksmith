import type * as React from 'react';
import { Combobox } from '@base-ui/react/combobox';
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { SheetStack, SheetStackPage, SheetStackRoot } from '../../../ui/SheetStack/SheetStack';
import { SheetStackRow } from '../../../ui/SheetStack/SheetStackRow';
import { InlineSearchList } from './inline-search-list';

afterEach(cleanup);

const OPTIONS = [{ value: 'fdn', label: 'Foundations' }];

function renderInline(options = OPTIONS, multiple = false, header?: React.ReactNode) {
  return render(
    <Combobox.Root items={options} multiple={multiple} inline open>
      <InlineSearchList
        id="edition"
        label="Edition"
        searchLabel="Search editions"
        emptyMessage="No matches"
        controlSize="lg"
        header={header}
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

  it('renders the header above the search field', () => {
    const view = renderInline(OPTIONS, true, <button type="button">Any</button>);
    const header = view.getByRole('button', { name: 'Any' });
    const search = view.getByRole('combobox', { name: 'Edition Search editions' });
    expect(header.compareDocumentPosition(search) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("joins a sheet sub-page's pinned toolbar, the header first, the list left to scroll", () => {
    const view = render(
      <SheetStack rootTitle="Filters">
        <SheetStackRoot>
          <SheetStackRow label="Edition" placeholder="Any" pageId="edition" />
          <SheetStackPage id="edition" title="Edition" backLabel="Back">
            <Combobox.Root items={OPTIONS} inline open>
              <InlineSearchList
                id="edition"
                label="Edition"
                searchLabel="Search editions"
                emptyMessage="No matches"
                controlSize="lg"
                header={<p>Operator</p>}
              />
            </Combobox.Root>
          </SheetStackPage>
        </SheetStackRoot>
      </SheetStack>
    );
    const search = view.getByRole('combobox', { name: 'Edition Search editions', hidden: true });
    const pinned = search.closest('.sticky');
    expect(pinned).not.toBeNull();
    expect(pinned?.textContent).toContain('Operator');
    expect(pinned?.contains(view.getByRole('listbox', { hidden: true }))).toBe(false);
  });
});
