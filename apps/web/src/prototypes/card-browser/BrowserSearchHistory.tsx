import { Popover, Drawer } from '@decksmith/web-ui';
import type { BrowserBindings } from './use-browser-controller/use-browser-controller';
import { BrowserHistoryInput } from './BrowserHistoryInput';
import { BrowserHistoryPanel } from './BrowserHistoryPanel';
/** Chooses anchored desktop history or the mobile history sheet. */
export function BrowserSearchHistory({ model }: { model: BrowserBindings }) {
  const { filters, recentOpen, setRecentOpen, pendingRecentFocus, searchInput, selected, wide } =
    model;
  const HistoryRoot = wide ? Popover : Drawer;
  return (
    <HistoryRoot
      {...(wide ? {} : { side: 'bottom' as const })}
      onOpenChangeComplete={(open) => {
        if (!open && pendingRecentFocus.current) {
          pendingRecentFocus.current = false;
          (wide
            ? searchInput.current
            : document.querySelector<HTMLElement>('#browser-title')
          )?.focus({
            preventScroll: true,
          });
        }
      }}
      open={selected === null && recentOpen && !filters.query.trim()}
      onOpenChange={setRecentOpen}
      modal={!wide}
    >
      <BrowserHistoryInput model={model} />
      <BrowserHistoryPanel model={model} />
    </HistoryRoot>
  );
}
