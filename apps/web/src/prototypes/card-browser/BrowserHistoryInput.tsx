import { flushSync } from 'react-dom';
import { History, Search, X } from 'lucide-react';
import {
  PopoverTrigger,
  DrawerTrigger,
  IconButton,
  InputGroupAddon,
  InputGroupInput,
} from '@decksmith/web-ui';
import type { BrowserBindings } from './use-browser-controller/use-browser-controller';

/** Coordinates text entry, history keyboard entry and explicit search dismissal. */
export function BrowserHistoryInput({ model }: { model: BrowserBindings }) {
  const {
    t,
    filters,
    setFilters,
    setRecentOpen,
    suppressRecentFocus,
    recentPanel,
    searchInput,
    rememberSearch,
    wide,
  } = model;
  const HistoryTrigger = wide ? PopoverTrigger : DrawerTrigger;
  return (
    <div className="flex min-h-11 min-w-0 flex-1 items-center md:min-h-0">
      <InputGroupAddon>
        <Search aria-hidden="true" />
      </InputGroupAddon>
      <InputGroupInput
        controlSize={wide ? 'sm' : 'lg'}
        ref={searchInput}
        onFocus={() => {
          if (suppressRecentFocus.current) {
            suppressRecentFocus.current = false;
            return;
          }
          if (wide && !filters.query.trim()) setRecentOpen(true);
        }}
        onClick={() => {
          if (wide && !filters.query.trim()) setRecentOpen(true);
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') rememberSearch();
          if (event.key === 'Escape') setRecentOpen(false);
          if (event.key === 'ArrowDown' && !filters.query.trim()) {
            event.preventDefault();
            flushSync(() => setRecentOpen(true));
            recentPanel.current?.querySelector<HTMLButtonElement>('[data-recent-query]')?.focus();
          }
        }}
        value={filters.query}
        onChange={(event) => {
          setFilters({ ...filters, query: event.target.value });
          setRecentOpen(false);
        }}
        className="min-w-0 flex-1 placeholder:text-text-muted md:h-8"
        aria-label={t('cardBrowser.search')}
        placeholder={t(
          wide ? 'cardBrowser.searchPlaceholder' : 'cardBrowser.searchMobilePlaceholder'
        )}
      />
      {filters.query ? (
        <InputGroupAddon align="inline-end" className="py-0">
          <IconButton
            icon={<X />}
            aria-label={t('cardBrowser.clearSearch')}
            onClick={() => setFilters({ ...filters, query: '' })}
            size={wide ? 'sm' : 'lg'}
            className="min-h-11 min-w-11 md:min-h-0 md:min-w-0"
          />
        </InputGroupAddon>
      ) : (
        <InputGroupAddon align="inline-end" className="py-0">
          <HistoryTrigger
            render={
              <IconButton
                icon={<History />}
                aria-label={t('cardBrowser.recentSearches')}
                size={wide ? 'sm' : 'lg'}
              />
            }
          />
        </InputGroupAddon>
      )}
    </div>
  );
}
