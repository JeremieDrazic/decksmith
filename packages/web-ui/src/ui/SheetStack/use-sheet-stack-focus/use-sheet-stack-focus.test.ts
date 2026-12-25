import { renderHook } from '@testing-library/react';
import { type RefObject } from 'react';
import { afterEach, describe, expect, it } from 'vitest';

import { useSheetStackFocus } from './use-sheet-stack-focus';

const ROOT_ID = 'root';

/** Narrow a `querySelector` result to its element type without a `!` or `as` assertion. */
function must<T extends Element>(element: T | null): T {
  if (element === null) {
    throw new Error('Expected element not found in the test DOM.');
  }
  return element;
}

/**
 * Builds a container holding a root view (with an opener row) and one sub-page (with a Back button),
 * mirroring the DOM a {@link SheetStack} renders, and returns the refs the hook reads.
 */
function setup() {
  const container = document.createElement('div');
  container.innerHTML = `
    <div data-root data-sheet-stack-active=""><button id="row">Rarity</button></div>
    <div data-page hidden><button data-sheet-back id="back">Back</button></div>
  `;
  document.body.append(container);
  const row = must(container.querySelector<HTMLButtonElement>('#row'));
  const back = must(container.querySelector<HTMLButtonElement>('#back'));
  const page = must(container.querySelector<HTMLDivElement>('[data-page]'));
  const root = must(container.querySelector<HTMLDivElement>('[data-root]'));

  /** Flip the DOM to the state the stack would render when `pageActive` is shown or hidden. */
  const showPage = (pageActive: boolean) => {
    if (pageActive) {
      delete root.dataset['sheetStackActive'];
      root.hidden = true;
      page.dataset['sheetStackActive'] = '';
      page.hidden = false;
    } else {
      delete page.dataset['sheetStackActive'];
      page.hidden = true;
      root.dataset['sheetStackActive'] = '';
      root.hidden = false;
    }
  };

  const rootRef = { current: container } as RefObject<HTMLDivElement | null>;
  const pendingReturn = { current: null } as RefObject<HTMLElement | null>;
  return { container, row, back, rootRef, pendingReturn, showPage };
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('useSheetStackFocus', () => {
  it('focuses the Back button when a sub-page becomes active', () => {
    const { back, rootRef, pendingReturn, showPage } = setup();
    const { rerender } = renderHook((props) => useSheetStackFocus(props), {
      initialProps: { activeId: ROOT_ID, rootId: ROOT_ID, rootRef, pendingReturn },
    });

    showPage(true);
    rerender({ activeId: 'rarity', rootId: ROOT_ID, rootRef, pendingReturn });

    expect(document.activeElement).toBe(back);
  });

  it('restores focus to the opener and clears it on return to the root', () => {
    const { row, rootRef, pendingReturn, showPage } = setup();
    const { rerender } = renderHook((props) => useSheetStackFocus(props), {
      initialProps: { activeId: 'rarity', rootId: ROOT_ID, rootRef, pendingReturn },
    });

    // The stack's back() records the opener before popping; simulate the pop back to the root.
    pendingReturn.current = row;
    showPage(false);
    rerender({ activeId: ROOT_ID, rootId: ROOT_ID, rootRef, pendingReturn });

    expect(document.activeElement).toBe(row);
    expect(pendingReturn.current).toBeNull();
  });

  it('never steals focus while the root is shown and nothing is pending', () => {
    const { rootRef, pendingReturn } = setup();
    const outside = document.createElement('button');
    document.body.append(outside);
    outside.focus();

    renderHook(() =>
      useSheetStackFocus({ activeId: ROOT_ID, rootId: ROOT_ID, rootRef, pendingReturn })
    );

    expect(document.activeElement).toBe(outside);
  });
});
