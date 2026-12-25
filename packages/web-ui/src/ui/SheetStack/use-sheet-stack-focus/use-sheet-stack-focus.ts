import { useEffect, type RefObject } from 'react';

/**
 * Moves focus as a {@link SheetStack} navigates — a genuine DOM sync (the target exists only after
 * the new page renders), so an effect in its own hook. Entering a sub-page focuses its Back button
 * (`[data-sheet-back]`); returning restores focus to the control that opened the page just left; the
 * root never steals focus (that would pull it off the row the user just activated).
 *
 * @param activeId - The id of the page currently shown.
 * @param rootId - The id of the root view (which never steals focus).
 * @param rootRef - The stack's container, scoped for the Back-button query.
 * @param pendingReturn - The element to restore focus to after a Back, set by the stack's `back()`.
 */
export function useSheetStackFocus({
  activeId,
  rootId,
  rootRef,
  pendingReturn,
}: {
  activeId: string;
  rootId: string;
  rootRef: RefObject<HTMLDivElement | null>;
  pendingReturn: RefObject<HTMLElement | null>;
}): void {
  useEffect(() => {
    const restore = pendingReturn.current;
    if (restore !== null) {
      pendingReturn.current = null;
      restore.focus();
      return;
    }
    if (activeId === rootId) {
      return;
    }
    const back = rootRef.current?.querySelector<HTMLElement>(
      '[data-sheet-stack-active] [data-sheet-back]'
    );
    back?.focus();
  }, [activeId, rootId, rootRef, pendingReturn]);
}
