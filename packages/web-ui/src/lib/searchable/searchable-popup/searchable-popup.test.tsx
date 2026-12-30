import { Combobox } from '@base-ui/react/combobox';
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { ModalLayerContext } from '../../floating/modal-layer-context';
import { SearchablePopup } from './searchable-popup';
import { stubLayout } from '../__fixtures__/stub-layout';

stubLayout();

afterEach(cleanup);

function renderPopup(inModal = false) {
  return render(
    <ModalLayerContext.Provider value={inModal}>
      <Combobox.Root items={[{ value: 'fdn', label: 'Foundations' }]} open>
        <SearchablePopup
          label="Edition"
          searchLabel="Search editions"
          emptyMessage="No matches"
          controlSize="md"
          virtualizerRef={{ current: null }}
        />
      </Combobox.Root>
    </ModalLayerContext.Provider>
  );
}

describe('SearchablePopup', () => {
  it('portals a dialog named by the choice, with the search on top and the options below', () => {
    const view = renderPopup();
    const dialog = view.getByRole('dialog', { name: 'Edition' });
    // Portalled: the dialog floats outside the render container.
    expect(view.container.contains(dialog)).toBe(false);
    const [search, option] = [
      view.getByRole('combobox', { name: 'Search editions' }),
      view.getByRole('option', { name: 'Foundations' }),
    ];
    expect(search.compareDocumentPosition(option) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('sits on the dropdown layer on a page and on the modal layer inside a dialog', () => {
    const page = renderPopup();
    expect(page.getByRole('dialog').parentElement?.className).toContain('z-dropdown');
    cleanup();
    const modal = renderPopup(true);
    expect(modal.getByRole('dialog').parentElement?.className).toContain('z-modal');
  });
});
