import type { Combobox } from '@base-ui/react/combobox';
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { useSearchDraft } from './use-search-draft';

afterEach(cleanup);

const details = (reason: string, isItemPress = false) =>
  ({ reason, isItemPress }) as unknown as Combobox.Root.ChangeEventDetails;

describe('useSearchDraft', () => {
  it('keeps what the user types as the draft', () => {
    const { result } = renderHook(() => useSearchDraft());
    act(() => result.current.draft.onInputValueChange('mod', details('input-change')));
    expect(result.current.draft.inputValue).toBe('mod');
  });

  it('ignores the value Base UI writes after an option press or for another reason', () => {
    const { result } = renderHook(() => useSearchDraft());
    act(() => result.current.draft.onInputValueChange('mod', details('input-change')));
    act(() => result.current.draft.onInputValueChange('', details('input-clear', true)));
    act(() => result.current.draft.onInputValueChange('Foundations', details('item-press')));
    expect(result.current.draft.inputValue).toBe('mod');
  });

  it('resets the draft when the popup closes, not when it opens', () => {
    const { result } = renderHook(() => useSearchDraft());
    act(() => result.current.popup.onOpenChange(true));
    act(() => result.current.draft.onInputValueChange('mod', details('input-change')));
    expect(result.current.popup.open).toBe(true);
    expect(result.current.draft.inputValue).toBe('mod');
    act(() => result.current.popup.onOpenChange(false));
    expect(result.current.popup.open).toBe(false);
    expect(result.current.draft.inputValue).toBe('');
  });

  it('compares and labels options by key and label', () => {
    const { result } = renderHook(() => useSearchDraft());
    const { isItemEqualToValue, itemToStringLabel } = result.current.draft;
    expect(isItemEqualToValue({ value: 'fdn', label: 'A' }, { value: 'fdn', label: 'B' })).toBe(
      true
    );
    expect(isItemEqualToValue({ value: 'fdn', label: 'A' }, { value: 'cmm', label: 'A' })).toBe(
      false
    );
    expect(itemToStringLabel({ value: 'fdn', label: 'Foundations' })).toBe('Foundations');
  });
});
