import { ArrowDown, ArrowUp } from 'lucide-react';
import { ToggleGroup, ToggleGroupItem } from '@decksmith/web-ui';
import type { BrowserBindings } from './use-browser-controller/use-browser-controller';

/** Keeps the two ordering directions equal in size on each control surface. */
export function BrowserSortDirection({ model }: { model: BrowserBindings }) {
  const { t, setPage, descending, setDescending, wide } = model;
  return (
    <ToggleGroup
      aria-label={t('cardBrowser.sortDirection')}
      variant="ghost"
      className="h-11 w-full rounded-interactive border border-border-interactive bg-surface md:h-8"
      size={wide ? 'sm' : 'lg'}
      spacing={0}
      value={[descending ? 'desc' : 'asc']}
      onValueChange={([direction]) => {
        if (direction) {
          setDescending(direction === 'desc');
          setPage(1);
        }
      }}
    >
      <ToggleGroupItem
        value="asc"
        className="h-full flex-1 border-0 aria-pressed:bg-accent aria-pressed:text-on-accent"
      >
        <ArrowUp />
        {t('cardBrowser.ascending')}
      </ToggleGroupItem>
      <ToggleGroupItem
        value="desc"
        className="h-full flex-1 border-0 aria-pressed:bg-accent aria-pressed:text-on-accent"
      >
        <ArrowDown />
        {t('cardBrowser.descending')}
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
