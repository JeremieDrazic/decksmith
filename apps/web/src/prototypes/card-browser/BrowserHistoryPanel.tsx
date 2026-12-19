import { flushSync } from 'react-dom';
import { History } from 'lucide-react';
import { PopoverContent, PopoverTitle, DrawerContent, DrawerTitle, Text } from '@decksmith/web-ui';
import type { BrowserBindings } from './use-browser-controller/use-browser-controller';

/** Renders recent queries with keyboard navigation and deliberate focus restoration. */
export function BrowserHistoryPanel({ model }: { model: BrowserBindings }) {
  const {
    t,
    filters,
    setFilters,
    setRecentOpen,
    recentAnchor,
    suppressRecentFocus,
    pendingRecentFocus,
    recentPanel,
    searchInput,
    recent,
    wide,
  } = model;
  const HistoryContent = wide ? PopoverContent : DrawerContent;
  const HistoryTitle = wide ? PopoverTitle : DrawerTitle;
  return (
    <HistoryContent
      {...(wide
        ? { anchor: recentAnchor, initialFocus: false, finalFocus: false }
        : {
            closeLabel: t('actions.close'),
            // A selected query removes the trigger; ordinary dismissal returns to it.
            finalFocus: pendingRecentFocus.current ? false : undefined,
          })}
      ref={recentPanel}
      id="prototype-recent-searches"
      {...(wide
        ? { align: 'start' as const, className: 'w-[var(--anchor-width)] max-w-112 p-2' }
        : {})}
      onKeyDown={(event) => {
        if (wide && event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          suppressRecentFocus.current = true;
          flushSync(() => setRecentOpen(false));
          searchInput.current?.focus();
          return;
        }
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
        const options = [
          ...event.currentTarget.querySelectorAll<HTMLButtonElement>('[data-recent-query]'),
        ];
        const index = options.indexOf(event.target as HTMLButtonElement);
        if (index === -1) return;
        event.preventDefault();
        options[
          (index + (event.key === 'ArrowDown' ? 1 : options.length - 1)) % options.length
        ]?.focus();
      }}
    >
      <HistoryTitle className="px-2 pt-1">
        <Text size="xs" tone="muted">
          {t('cardBrowser.recentSearches')}
        </Text>
      </HistoryTitle>
      <ul className="mt-1">
        {recent.map((query) => (
          <li key={query}>
            <button
              type="button"
              data-recent-query
              onClick={() => {
                pendingRecentFocus.current = !wide;
                flushSync(() => {
                  setFilters({ ...filters, query });
                  setRecentOpen(false);
                });
                if (wide) searchInput.current?.focus();
              }}
              className="flex min-h-11 w-full items-center gap-3 rounded-interactive px-2 text-left text-text-muted outline-none hover:bg-surface-hover focus-visible:bg-surface-hover focus-visible:ring-2 focus-visible:ring-border-focus md:min-h-8"
            >
              <History className="size-3.5" aria-hidden="true" />
              <Text size="sm">{query}</Text>
            </button>
          </li>
        ))}
      </ul>
    </HistoryContent>
  );
}
