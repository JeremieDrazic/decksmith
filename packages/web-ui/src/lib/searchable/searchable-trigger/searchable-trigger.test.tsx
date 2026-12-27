import { Combobox } from '@base-ui/react/combobox';
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { SearchableTrigger } from './searchable-trigger';

afterEach(cleanup);

function renderTrigger(props: { invalid?: boolean; describedBy?: string } = {}) {
  return render(
    <>
      <Combobox.Root items={[]}>
        <SearchableTrigger id="edition" label="Edition" controlSize="md" {...props}>
          All editions
        </SearchableTrigger>
      </Combobox.Root>
      <p id="edition-help">Search by name or code.</p>
    </>
  );
}

describe('SearchableTrigger', () => {
  it('is a named button-like combobox opening a dialog, showing its value', () => {
    const view = renderTrigger();
    const trigger = view.getByRole('combobox', { name: 'Edition' });
    expect(trigger.tagName).toBe('BUTTON');
    expect(trigger.id).toBe('edition');
    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
    expect(trigger.textContent).toContain('All editions');
  });

  it('exposes the invalid state and the caller description', () => {
    const view = renderTrigger({ invalid: true, describedBy: 'edition-help' });
    const trigger = view.getByRole('combobox', { name: 'Edition' });
    expect(trigger.getAttribute('aria-invalid')).toBe('true');
    // The shown value comes first, then the caller's help.
    expect(trigger.getAttribute('aria-describedby')?.split(' ')).toHaveLength(2);
    expect(trigger.getAttribute('aria-describedby')?.endsWith(' edition-help')).toBe(true);
  });

  it('leaves aria-invalid off when valid, and is still described by its value', () => {
    const trigger = renderTrigger().getByRole('combobox', { name: 'Edition' });
    expect(trigger.hasAttribute('aria-invalid')).toBe(false);
    const valueId = trigger.getAttribute('aria-describedby') ?? '';
    expect(document.querySelector(`[id="${valueId}"]`)?.textContent).toBe('All editions');
  });
});
