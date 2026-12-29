import { Combobox } from '@base-ui/react/combobox';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { SearchOption } from '../search-option.types';
import { ChipsTrigger } from './chips-trigger';

afterEach(cleanup);

const OPTIONS: SearchOption[] = [
  { value: 'fdn', label: 'Foundations' },
  { value: 'cmm', label: 'Commander Masters' },
  { value: 'mh3', label: 'Modern Horizons 3' },
];

function renderTrigger(selected: SearchOption[], onRemove = vi.fn(), disabled = false) {
  const view = render(
    <Combobox.Root items={OPTIONS} multiple value={selected} disabled={disabled}>
      <ChipsTrigger
        id="edition"
        label="Edition"
        controlSize="sm"
        selected={selected}
        placeholder="All editions"
        removeLabel={(label) => `Remove ${label}`}
        onRemove={onRemove}
        disabled={disabled}
      />
    </Combobox.Root>
  );
  return { view, onRemove };
}

describe('ChipsTrigger', () => {
  it('shows the placeholder and no chip while nothing is selected', () => {
    const { view } = renderTrigger([]);
    const trigger = view.getByRole('combobox', { name: 'Edition' });
    expect(trigger.textContent).toBe('All editions');
    expect(view.queryAllByRole('button', { name: /^Remove / })).toHaveLength(0);
  });

  it('keeps the chips outside the trigger button, which a button cannot contain', () => {
    const { view } = renderTrigger(OPTIONS.slice(0, 2));
    const trigger = view.getByRole('combobox', { name: 'Edition' });
    const remove = view.getByRole('button', { name: 'Remove Foundations' });
    expect(trigger.contains(remove)).toBe(false);
  });

  it('shows two chips then a decorative "+N", and describes every selected label', () => {
    const { view } = renderTrigger(OPTIONS);
    expect(view.getAllByRole('button', { name: /^Remove / })).toHaveLength(2);
    expect(view.getByText('+1').getAttribute('aria-hidden')).toBe('true');
    const trigger = view.getByRole('combobox', { name: 'Edition' });
    expect(trigger.textContent).toBe('Foundations, Commander Masters, Modern Horizons 3');
  });

  it('removes a value from its chip and moves focus back to the trigger', () => {
    const { view, onRemove } = renderTrigger(OPTIONS.slice(0, 1));
    fireEvent.click(view.getByRole('button', { name: 'Remove Foundations' }));
    expect(onRemove).toHaveBeenCalledWith('fdn');
    expect(document.activeElement).toBe(view.getByRole('combobox', { name: 'Edition' }));
  });

  it('disables the remove buttons with the control', () => {
    const { view, onRemove } = renderTrigger(OPTIONS.slice(0, 1), vi.fn(), true);
    const remove = view.getByRole('button', { name: 'Remove Foundations' });
    expect(remove).toHaveProperty('disabled', true);
    fireEvent.click(remove);
    expect(onRemove).not.toHaveBeenCalled();
  });
});
