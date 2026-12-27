import { Combobox } from '@base-ui/react/combobox';
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { SearchField } from './search-field';

afterEach(cleanup);

function renderField(props: Partial<Parameters<typeof SearchField>[0]> = {}) {
  return render(
    <Combobox.Root items={[]} inline open>
      <SearchField label="Search editions" controlSize="md" {...props} />
    </Combobox.Root>
  );
}

describe('SearchField', () => {
  it('is a combobox named by its own label, with the placeholder', () => {
    const view = renderField({ placeholder: 'Name or code' });
    const input = view.getByRole('combobox', { name: 'Search editions' });
    expect(input.getAttribute('placeholder')).toBe('Name or code');
  });

  it('prefixes the visible choice name when given (inline mode)', () => {
    const view = renderField({ choiceLabel: 'Edition', id: 'edition-search' });
    const input = view.getByRole('combobox', { name: 'Edition Search editions' });
    expect(input.id).toBe('edition-search');
  });

  it('keeps its own name inside a labelling context instead of inheriting it', () => {
    const view = render(
      // oxlint-disable-next-line jsx-a11y/label-has-associated-control -- the misuse under test
      <label>
        Edition
        <Combobox.Root items={[]} inline open>
          <SearchField label="Search editions" controlSize="sm" />
        </Combobox.Root>
      </label>
    );
    expect(view.getByRole('combobox', { name: 'Search editions' })).toBeTruthy();
  });

  it('does not show the open-combobox border at rest, while keeping the focus border', () => {
    const view = renderField();
    const box = view.getByRole('combobox', { name: 'Search editions' }).parentElement;
    expect(box?.className).toContain(
      '[&:has(input[aria-expanded=true]:not(:focus-visible))]:border-border-interactive'
    );
    expect(box?.className).toContain('[&:has(input:focus-visible)]:border-border-focus');
  });
});
