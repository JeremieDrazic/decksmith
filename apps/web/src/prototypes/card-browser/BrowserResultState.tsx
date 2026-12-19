import { Search, WifiOff } from 'lucide-react';
import { Button, Heading, Text } from '@decksmith/web-ui';
import { CardResults } from './CardResults';
import type { BrowserBindings } from './use-browser-controller/use-browser-controller';
import { DEFAULT_FILTERS } from './default-filters';
/** Chooses results, retry or a recoverable empty state without losing search context. */
export function BrowserResultState({ model }: { model: BrowserBindings }) {
  const {
    changeSort,
    t,
    filters,
    setFilters,
    savedIds,
    descending,
    view,
    wide,
    toggleSaved,
    results,
    visibleResults,
    error,
    loading,
    unfiltered,
    recoverFilters,
    removeLabel,
    openCard,
    setRecovered,
    auraStyle,
    smokeStyle,
  } = model;
  return (
    <>
      {' '}
      {error ? (
        <section
          role="alert"
          aria-labelledby="card-browser-error-title"
          className="relative isolate flex min-h-72 flex-col items-center justify-center gap-4 overflow-hidden rounded-surface bg-surface px-5 py-6 text-center md:min-h-88 md:gap-5 md:px-10 md:py-10"
        >
          <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-error" />
          <span
            aria-hidden="true"
            className="flex size-12 items-center justify-center rounded-badge bg-error-subtle text-error-text md:size-16"
          >
            <WifiOff className="size-7 md:size-8" />
          </span>
          <div className="max-w-prose space-y-3">
            <Heading as="h2" id="card-browser-error-title" size={wide ? '2xl' : 'xl'}>
              {t('cardBrowser.errorTitle')}
            </Heading>
            <Text as="p" size="sm" tone="muted">
              {t('cardBrowser.errorHelp')}
            </Text>
          </div>
          <Button size={wide ? 'md' : 'lg'} onClick={() => setRecovered(true)}>
            {t('cardBrowser.retry')}
          </Button>
        </section>
      ) : !loading && results.length === 0 ? (
        <div className="flex min-h-80 flex-col items-center justify-center gap-4 text-center">
          <Search className="size-8 text-text-muted" aria-hidden="true" />
          <Heading as="h2" size="xl">
            {t('cardBrowser.emptyTitle')}
          </Heading>
          <Text as="p" size="sm" tone="muted">
            {t(recoverFilters ? 'cardBrowser.filterConflict' : 'cardBrowser.emptyHelp')}
          </Text>
          <Button
            variant="secondary"
            onClick={() => {
              setFilters(recoverFilters ? unfiltered : { ...DEFAULT_FILTERS, sort: filters.sort });
              setRecovered(true);
            }}
            className="min-h-11 md:min-h-0"
          >
            {recoverFilters ? removeLabel : t('cardBrowser.clearAll')}
          </Button>
        </div>
      ) : (
        <div
          role={loading ? 'region' : undefined}
          aria-busy={loading || undefined}
          aria-label={loading ? t('cardBrowser.loading') : undefined}
        >
          <CardResults
            loading={loading}
            cards={visibleResults}
            savedIds={savedIds}
            toggleSaved={toggleSaved}
            sort={filters.sort}
            descending={descending}
            onSort={changeSort}
            view={view}
            auraStyle={auraStyle}
            smokeStyle={smokeStyle}
            onSelect={openCard}
          />
        </div>
      )}
    </>
  );
}
