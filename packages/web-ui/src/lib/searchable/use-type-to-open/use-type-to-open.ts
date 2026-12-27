import type { BaseUIEvent } from '@base-ui/react/types';
import { useRef, type FocusEvent, type KeyboardEvent } from 'react';

/**
 * Appends text to an input through the prototype's value setter and an `input` event, so React and
 * Base UI receive it exactly as typing. Writing the controlled value from state instead bypasses
 * Base UI's input handling: its list navigation would keep indexing the unfiltered options, and an
 * immediate Enter would close without committing.
 */
function typeInto(input: HTMLInputElement, text: string) {
  // The prototype's setter, run on this input: React tracks its own setter and would drop the event.
  Reflect.set(HTMLInputElement.prototype, 'value', input.value + text, input);
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

/**
 * Type-to-open for a searchable selector whose search lives in its popup: a printable key on the
 * focused trigger opens the popup with that key already searched, and never commits a value on its
 * own (Base UI's trigger typeahead would commit the first match without opening).
 *
 * Focus reaches the search field one render after opening, so the next keys of a fast typist still
 * land on the trigger: they are buffered (a space included, Backspace edits the buffer) and typed
 * into the search field when it takes focus.
 *
 * @param open Whether the popup is open.
 * @returns The trigger's `onKeyDown`, the search field's `onFocus`, and `clear` for when it closes.
 */
export function useTypeToOpen(open: boolean) {
  const pending = useRef('');

  const onTriggerKeyDown = (event: BaseUIEvent<KeyboardEvent<HTMLButtonElement>>) => {
    if (open && (event.key === 'Enter' || event.key === 'Backspace')) {
      event.preventBaseUIHandler();
      event.preventDefault();
      if (event.key === 'Backspace') pending.current = pending.current.slice(0, -1);
      return;
    }
    // Closed, Space opens the popup like a native select. Keys without a printable value (and the
    // `Unidentified` keys of some mobile IMEs) keep Base UI's default handling.
    if (event.key.length !== 1 || (event.key === ' ' && !open)) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventBaseUIHandler();
    event.preventDefault();
    pending.current += event.key;
    if (!open) event.currentTarget.click();
  };

  const onSearchFocus = (event: FocusEvent<HTMLInputElement>) => {
    const draft = pending.current;
    pending.current = '';
    if (draft) typeInto(event.currentTarget, draft);
  };

  const clear = () => {
    pending.current = '';
  };

  return { onTriggerKeyDown, onSearchFocus, clear };
}
