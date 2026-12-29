import { ArrowLeft, ChevronRight } from 'lucide-react';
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
import { createPortal } from 'react-dom';

import { cn } from '../../lib/cn';
import { Text } from '../../typography/Text/Text';
import { IconButton } from '../IconButton/IconButton';

import { useSheetStackFocus } from './use-sheet-stack-focus';

/** The id of the always-present root view. */
const ROOT_ID = 'root';

/** A column that takes the height its parent column gives it, so its last part can scroll. */
const PAGE_FILL = 'flex min-h-0 flex-1 flex-col';

type SheetStackContextValue = {
  /** The id of the page currently shown. */
  activeId: string;
  /** Show the sub-page `id`, remembering the focused control to return to on `back()`. */
  push: (id: string) => void;
  /** Return to the previous page. A no-op at the root. */
  back: () => void;
  /** The container each {@link SheetStackPage} portals into, so a page can be declared next to the
   *  control that opens it yet render outside the root (which hides when a page is active). */
  pagesEl: HTMLDivElement | null;
  /** The root view's title, the first crumb of every sub-page ("Filters › Keyword"). */
  rootTitle: string | undefined;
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
 * Each {@link SheetStackPage} portals out of the root, so a page can be declared right next to the
 * control that opens it (inside {@link SheetStackRoot}) and still render once the root is hidden.
 *
 * @param children - A {@link SheetStackRoot} (with its rows and their colocated pages).
 * @param rootTitle - The root view's title (the sheet's), shown as the first crumb of each sub-page.
 * @param className - Extra classes for the stack container.
 */
export function SheetStack({
  children,
  rootTitle,
  className,
}: {
  children: ReactNode;
  rootTitle?: string;
  className?: string;
}) {
  const [stack, setStack] = useState<string[]>([ROOT_ID]);
  // The control to refocus when a page is popped, keyed by the page it opened (WCAG 2.4.3).
  const returnFocus = useRef<Record<string, HTMLElement | null>>({});
  const pendingReturn = useRef<HTMLElement | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  // State, not a ref: pages portal here, so a re-render is needed once the target element exists.
  const [pagesEl, setPagesEl] = useState<HTMLDivElement | null>(null);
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

  const value = useMemo(
    () => ({ activeId, push, back, pagesEl, rootTitle }),
    [activeId, push, back, pagesEl, rootTitle]
  );

  return (
    <SheetStackContext.Provider value={value}>
      {/* With a page shown, the stack and its pages fill the sheet body as a column, so a page can
          hand the height down to the one part that scrolls (its list) instead of scrolling whole. */}
      <div
        ref={containerRef}
        className={cn('relative', activeId !== ROOT_ID && PAGE_FILL, className)}
      >
        {children}
        <div ref={setPagesEl} className={activeId === ROOT_ID ? undefined : PAGE_FILL} />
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
 * A sub-page of a {@link SheetStack}, shown when its `id` is active: Back and a breadcrumb
 * ("Filters › Keyword", when the stack has a `rootTitle`), then its content. Shown, it fills the sheet
 * body as a column, so content that takes the remaining height (an inline searchable list) scrolls
 * by itself while the header and search stay. Escape goes back one level rather than closing the
 * whole sheet.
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
  const { activeId, back, pagesEl, rootTitle } = useSheetStack();
  const active = activeId === id;
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      // Back out one level instead of letting the surrounding Drawer/Dialog close.
      event.stopPropagation();
      back();
    }
  };
  if (pagesEl === null) {
    return null;
  }
  return createPortal(
    <div
      data-sheet-stack-page=""
      data-sheet-stack-active={active ? '' : undefined}
      hidden={!active}
      onKeyDown={onKeyDown}
      // Shown, it is a column filling the sheet: the header stays, its content takes the rest.
      className={cn('data-[sheet-stack-active]:flex', 'min-h-0 flex-1 flex-col gap-2')}
    >
      <div data-sheet-stack-header="" className="-ml-2 flex shrink-0 items-center gap-1">
        <IconButton
          data-sheet-back=""
          icon={<ArrowLeft />}
          aria-label={backLabel}
          variant="ghost"
          size="sm"
          touch
          onClick={back}
        />
        {rootTitle === undefined ? (
          <Text as="p" weight="semibold">
            {title}
          </Text>
        ) : (
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center gap-1.5">
              <li>
                <Text tone="muted">{rootTitle}</Text>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="size-4 text-text-muted" />
              </li>
              <li aria-current="page">
                <Text weight="semibold">{title}</Text>
              </li>
            </ol>
          </nav>
        )}
      </div>
      {children}
    </div>,
    pagesEl
  );
}
