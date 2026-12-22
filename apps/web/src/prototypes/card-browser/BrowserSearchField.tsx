import { Palette } from 'lucide-react';
import {
  Button,
  Popover,
  PopoverContent,
  PopoverTrigger,
  PopoverTitle,
  InputGroup,
} from '@decksmith/web-ui';
import { BrowserFilterControls } from './BrowserFilterControls';
import type { BrowserBindings } from './use-browser-controller/use-browser-controller';
import { BrowserSearchHistory } from './BrowserSearchHistory';
import { BrowserFilterPanel } from './BrowserFilterPanel';
import { BrowserActiveFilters } from './BrowserActiveFilters';
/** Composes text search, responsive filter access and active criteria in one field. */
export function BrowserSearchField({ model }: { model: BrowserBindings }) {
  const { t, filters, setFilters, recentAnchor, wide } = model;
  return (
    <InputGroup
      controlSize={wide ? 'sm' : 'lg'}
      ref={recentAnchor}
      className="@container/search h-auto flex-wrap gap-1.5 rounded-surface p-1 md:p-1.5"
    >
      <BrowserSearchHistory model={model} />
      {wide ? null : <div className="shrink-0">{<BrowserFilterPanel model={model} />}</div>}
      {wide ? (
        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden items-center gap-2 @min-[43rem]/search:flex">
            <Popover>
              <PopoverTrigger
                render={
                  <Button
                    variant="ghost"
                    startIcon={<Palette />}
                    size={wide ? 'sm' : 'lg'}
                    className="min-h-11 min-w-11 md:min-h-0 md:min-w-0"
                  />
                }
                aria-label={t('cardBrowser.colorsLabel')}
              >
                <span className="hidden sm:inline">{t('cardBrowser.colorsLabel')}</span>
              </PopoverTrigger>
              <PopoverContent align="start" className="w-auto max-w-[calc(100vw-1rem)] p-3">
                <PopoverTitle>{t('cardBrowser.colorsLabel')}</PopoverTitle>
                <BrowserFilterControls filters={filters} onChange={setFilters} colorsOnly />
              </PopoverContent>
            </Popover>
            <BrowserFilterControls filters={filters} onChange={setFilters} rarityOnly />
          </div>
          {<BrowserFilterPanel model={model} />}
        </div>
      ) : null}

      <BrowserActiveFilters model={model} />
    </InputGroup>
  );
}
