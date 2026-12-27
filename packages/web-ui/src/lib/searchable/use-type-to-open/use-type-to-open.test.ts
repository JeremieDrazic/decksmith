import type { BaseUIEvent } from '@base-ui/react/types';
import { renderHook } from '@testing-library/react';
import type { FocusEvent, KeyboardEvent } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { useTypeToOpen } from './use-type-to-open';

function keyDown(key: string, modifiers: { ctrlKey?: boolean } = {}) {
  const click = vi.fn();
  const event = {
    key,
    ctrlKey: modifiers.ctrlKey ?? false,
    metaKey: false,
    altKey: false,
    preventBaseUIHandler: vi.fn(),
    preventDefault: vi.fn(),
    currentTarget: { click },
  };
  return {
    event: event as unknown as BaseUIEvent<KeyboardEvent<HTMLButtonElement>>,
    click,
    raw: event,
  };
}

/** Focuses a real input through the hook and returns what was typed into it. */
function typedOnFocus(onSearchFocus: (event: FocusEvent<HTMLInputElement>) => void) {
  const input = document.createElement('input');
  const typed: string[] = [];
  input.addEventListener('input', () => typed.push(input.value));
  onSearchFocus({ currentTarget: input } as unknown as FocusEvent<HTMLInputElement>);
  return { value: input.value, events: typed.length };
}

describe('useTypeToOpen', () => {
  it('opens on a printable key without letting Base UI commit, then types the buffer on focus', () => {
    const closed = renderHook(() => useTypeToOpen(false)).result.current;
    const { event, click, raw } = keyDown('c');
    closed.onTriggerKeyDown(event);
    expect(raw.preventBaseUIHandler).toHaveBeenCalled();
    expect(click).toHaveBeenCalledTimes(1);
    expect(typedOnFocus(closed.onSearchFocus)).toEqual({ value: 'c', events: 1 });
  });

  it('buffers keys (a space included) while open, edits on Backspace, swallows Enter', () => {
    const open = renderHook(() => useTypeToOpen(true)).result.current;
    for (const key of ['a', ' ', 'b', 'x', 'Backspace']) open.onTriggerKeyDown(keyDown(key).event);
    const enter = keyDown('Enter');
    open.onTriggerKeyDown(enter.event);
    expect(enter.raw.preventBaseUIHandler).toHaveBeenCalled();
    expect(enter.click).not.toHaveBeenCalled();
    expect(typedOnFocus(open.onSearchFocus).value).toBe('a b');
  });

  it('leaves Space on a closed trigger, shortcuts and non-printable keys to Base UI', () => {
    const closed = renderHook(() => useTypeToOpen(false)).result.current;
    for (const press of [keyDown(' '), keyDown('c', { ctrlKey: true }), keyDown('ArrowDown')]) {
      closed.onTriggerKeyDown(press.event);
      expect(press.raw.preventBaseUIHandler).not.toHaveBeenCalled();
      expect(press.click).not.toHaveBeenCalled();
    }
    expect(typedOnFocus(closed.onSearchFocus)).toEqual({ value: '', events: 0 });
  });

  it('drops the buffer on clear', () => {
    const open = renderHook(() => useTypeToOpen(true)).result.current;
    open.onTriggerKeyDown(keyDown('z').event);
    open.clear();
    expect(typedOnFocus(open.onSearchFocus).value).toBe('');
  });
});
