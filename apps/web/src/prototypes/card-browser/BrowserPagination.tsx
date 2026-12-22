import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button, IconButton, Text } from '@decksmith/web-ui';
import type { BrowserBindings } from './use-browser-controller/use-browser-controller';

/** Paginates the local result set and preserves the ready/loading geometry. */
export function BrowserPagination({ model }: { model: BrowserBindings }) {
  const { t, page, wide, changePage, results, pageSize, pageCount, error, loading } = model;
  return (
    <>
      {' '}
      {!error && pageCount > 1 ? (
        <nav
          data-result-loading={loading || undefined}
          inert={loading}
          aria-hidden={loading || undefined}
          aria-label={t('cardBrowser.pagination')}
          className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-5"
        >
          <Text data-result-placeholder="text" size="xs" tone="muted">
            {t('cardBrowser.pageRange', {
              start: (page - 1) * pageSize + 1,
              end: Math.min(page * pageSize, results.length),
              count: results.length,
            })}
          </Text>
          <div className="flex items-center gap-2">
            <IconButton
              data-result-placeholder="option"
              icon={<ChevronLeft />}
              aria-label={t('cardBrowser.previousPage')}
              disabled={page === 1}
              size={wide ? 'sm' : 'lg'}
              className="min-h-11 min-w-11 md:min-h-0 md:min-w-0"
              onClick={() => changePage(page - 1)}
            />
            {Array.from({ length: pageCount }, (_, index) => (
              <Button
                data-result-placeholder="option"
                key={index}
                variant={page === index + 1 ? 'secondary' : 'ghost'}
                aria-current={page === index + 1 ? 'page' : undefined}
                aria-label={t('cardBrowser.page', { page: index + 1 })}
                size={wide ? 'sm' : 'lg'}
                className="min-h-11 min-w-11 md:min-h-0 md:min-w-0"
                onClick={() => changePage(index + 1)}
              >
                {index + 1}
              </Button>
            ))}
            <IconButton
              data-result-placeholder="option"
              icon={<ChevronRight />}
              aria-label={t('cardBrowser.nextPage')}
              disabled={page === pageCount}
              size={wide ? 'sm' : 'lg'}
              className="min-h-11 min-w-11 md:min-h-0 md:min-w-0"
              onClick={() => changePage(page + 1)}
            />
          </div>
        </nav>
      ) : null}
    </>
  );
}
