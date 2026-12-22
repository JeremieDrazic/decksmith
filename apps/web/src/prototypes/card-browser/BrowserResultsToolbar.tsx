import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  Text,
  ToggleGroup,
  ToggleGroupItem,
} from '@decksmith/web-ui';
import type { BrowserBindings } from './use-browser-controller/use-browser-controller';
import { VIEWS } from './views';
import { BrowserSortControl } from './BrowserSortControl';
/** Announces result totals and composes sort and desktop representation choices. */
export function BrowserResultsToolbar({ model }: { model: BrowserBindings }) {
  const { t, view, setView, wide, resultsToolbar, results, error, loading } = model;
  return (
    <div
      ref={resultsToolbar}
      className="my-1 flex scroll-mt-16 flex-wrap items-center justify-between gap-1 md:my-6 md:gap-3 md:border-t md:border-border-subtle md:pt-5"
    >
      <Text
        as="p"
        size="sm"
        tone="muted"
        role="status"
        aria-live="polite"
        data-result-loading={loading || undefined}
      >
        <span data-result-placeholder="text" aria-hidden={loading || undefined}>
          {error
            ? t('cardBrowser.unavailable')
            : t('cardBrowser.resultCount', { count: results.length })}
        </span>
        {loading ? <span className="sr-only">{t('cardBrowser.loading')}</span> : null}
      </Text>
      <div className="flex flex-wrap items-center gap-3">
        <BrowserSortControl model={model} />
        {wide ? (
          <ToggleGroup
            size={wide ? 'sm' : 'lg'}
            multiple={false}
            value={[view]}
            onValueChange={(values) => {
              const next = values.at(0);
              if (next === 'gallery' || next === 'compact' || next === 'list' || next === 'table') {
                setView(next);
              }
            }}
            aria-label={t('cardBrowser.view')}
            spacing={0}
            variant="secondary"
          >
            {VIEWS.map(({ value, icon: Icon }) => (
              <Tooltip key={value}>
                <TooltipTrigger
                  render={
                    <ToggleGroupItem
                      value={value}
                      aria-label={t(`cardBrowser.views.${value}`)}
                      size={wide ? 'sm' : 'lg'}
                      className="min-h-11 min-w-11 aria-pressed:[&_svg]:stroke-[2.5] md:min-h-0 md:min-w-8"
                    />
                  }
                >
                  <Icon className="size-4" aria-hidden="true" />
                </TooltipTrigger>
                <TooltipContent>{t(`cardBrowser.views.${value}`)}</TooltipContent>
              </Tooltip>
            ))}
          </ToggleGroup>
        ) : null}
      </div>
    </div>
  );
}
