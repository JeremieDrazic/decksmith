import { ArrowLeft } from 'lucide-react';
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';

import { cn } from '../../lib/cn';
import { Text } from '../../typography/Text/Text';
import { IconButton } from '../IconButton/IconButton';

import { useSheetStackFocus } from './use-sheet-stack-focus';

/** The id of the always-present root view. */
const ROOT_ID = 'root';

type SheetStackContextValue = {
  /** The id of the page currently shown. */
  activeId: string;
  /** Show the sub-page `id`, remembering the focused control to return to on `back()`. */
  push: (id: string) => void;
  /** Return to the previous page. A no-op at the root. */
  back: () => void;
};

const SheetStackContext = createContext<SheetStackContextValue | null>(null);

/**
 * Drive a {@link SheetStack} from a control inside it (a row that opens a sub-page, a custom Back).
 * Throws outside a `SheetStack` so a miswired control fails loudly rather than silently doing nothing.
 */
export function useSheetStack(): SheetStackContextValue {
  const context = useContext(SheetStackContext);
  if (context === null) {
    throw new Error('useSheetStack must be used within a <SheetStack>.');
  }
  return context;
}

/**
 * A stacked-navigation surface for a mobile sheet: instead of popping a floating list over the
 * sheet, a secondary choice **replaces the sheet's content** — the root view holds the primary
 * content and each {@link SheetStackPage} opens over it with a Back header, per the floating-element
 * direction for phones (#208). All pages stay mounted (hidden when inactive) so each keeps its own
 * state and scroll position. Presentational and i18n-free: the caller owns ids, titles and labels.
 *
 * @param children - A {@link SheetStackRoot} and one {@link SheetStackPage} per sub-view.
 * @param className - Extra classes for the stack container.
 */
export function SheetStack({ children, className }: { children: ReactNode; className?: string }) {
  const [stack, setStack] = useState<string[]>([ROOT_ID]);
  // The control to refocus when a page is popped, keyed by the page it opened (WCAG 2.4.3).
  const returnFocus = useRef<Record<string, HTMLElement | null>>({});
  const pendingReturn = useRef<HTMLElement | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const activeId = stack.at(-1) ?? ROOT_ID;

  const push = useCallback((id: string) => {
    returnFocus.current[id] =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setStack((current) => [...current, id]);
  }, []);

  const back = useCallback(() => {
    setStack((current) => {
      if (current.length <= 1) {
        return current;
      }
      const popped = current.at(-1);
      pendingReturn.current = popped === undefined ? null : (returnFocus.current[popped] ?? null);
      return current.slice(0, -1);
    });
  }, []);

  useSheetStackFocus({ activeId, rootId: ROOT_ID, rootRef: containerRef, pendingReturn });

  const value = useMemo(() => ({ activeId, push, back }), [activeId, push, back]);

  return (
    <SheetStackContext.Provider value={value}>
      <div ref={containerRef} className={cn('relative', className)}>
        {children}
      </div>
    </SheetStackContext.Provider>
  );
}

/**
 * The root view of a {@link SheetStack} — the primary content, shown until a sub-page is pushed.
 * It never steals focus on return, so the control that opened a page keeps it.
 */
export function SheetStackRoot({ children }: { children: ReactNode }) {
  const { activeId } = useSheetStack();
  const active = activeId === ROOT_ID;
  return (
    <div data-sheet-stack-active={active ? '' : undefined} hidden={!active}>
      {children}
    </div>
  );
}

/**
 * A sub-page of a {@link SheetStack}: a Back header (button + title) over the page's content, shown
 * when its `id` is active. Escape goes back one level rather than closing the whole sheet.
 *
 * @param backLabel - The accessible name of the Back button (translated by the caller).
 */
export function SheetStackPage({
  id,
  title,
  backLabel,
  children,
}: {
  id: string;
  title: string;
  backLabel: string;
  children: ReactNode;
}) {
  const { activeId, back } = useSheetStack();
  const active = activeId === id;
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      // Back out one level instead of letting the surrounding Drawer/Dialog close.
      event.stopPropagation();
      back();
    }
  };
  return (
    <div data-sheet-stack-active={active ? '' : undefined} hidden={!active} onKeyDown={onKeyDown}>
      <div className="mb-3 flex items-center gap-2">
        <IconButton
          data-sheet-back=""
          icon={<ArrowLeft />}
          aria-label={backLabel}
          variant="ghost"
          size="sm"
          touch
          onClick={back}
        />
        <Text as="p" weight="semibold">
          {title}
        </Text>
      </div>
      {children}
    </div>
  );
}
