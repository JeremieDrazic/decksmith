import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button, IconButton, Text } from '@decksmith/web-ui';

import { getPageWindow } from './page-window';

/** Shared touch-target sizing: 44px on mobile, compact on desktop. */
const PAGER_CONTROL = 'min-h-11 min-w-11 md:min-h-0 md:min-w-0';

/**
 * Pagination for the whole result set (not a local slice). Renders a bounded window
 * of page buttons ({@link getPageWindow}) plus previous/next, and a range summary.
 * Hidden when there is a single page.
 *
 * @param page - Current 1-based page.
 * @param pageCount - Total number of pages.
 * @param totalCount - Total number of matching cards (for the range summary).
 * @param pageSize - Results per page (for the range summary).
 * @param onPageChange - Commits a new page.
 */
export function CardsPagination({
  page,
  pageCount,
  totalCount,
  pageSize,
  onPageChange,
}: {
  page: number;
  pageCount: number;
  totalCount: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}) {
  const { t } = useTranslation('common');

  if (pageCount <= 1) {
    return null;
  }

  const items = getPageWindow(page, pageCount);
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalCount);
  // At the bounds the prev/next controls are inert but stay focusable (aria-disabled,
  // not `disabled`), so a keyboard user who reaches an edge keeps their place instead
  // of being dropped to the document body.
  const atStart = page === 1;
  const atEnd = page === pageCount;

  return (
    <nav
      aria-label={t('cardBrowser.pagination')}
      className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-5"
    >
      <Text size="xs" tone="muted">
        {t('cardBrowser.pageRange', { start, end, count: totalCount })}
      </Text>
      <div className="flex items-center gap-1.5">
        <IconButton
          icon={<ChevronLeft />}
          aria-label={t('cardBrowser.previousPage')}
          aria-disabled={atStart || undefined}
          size="sm"
          className={atStart ? `${PAGER_CONTROL} opacity-disabled` : PAGER_CONTROL}
          onClick={() => {
            if (!atStart) onPageChange(page - 1);
          }}
        />
        {items.map((item, index) =>
          item === 'ellipsis' ? (
            <Text
              key={`ellipsis-${String(index)}`}
              aria-hidden="true"
              size="sm"
              tone="muted"
              className="px-1"
            >
              …
            </Text>
          ) : (
            <Button
              key={item}
              variant={item === page ? 'secondary' : 'ghost'}
              aria-current={item === page ? 'page' : undefined}
              aria-label={t('cardBrowser.page', { page: item })}
              size="sm"
              className={PAGER_CONTROL}
              onClick={() => onPageChange(item)}
            >
              {item}
            </Button>
          )
        )}
        <IconButton
          icon={<ChevronRight />}
          aria-label={t('cardBrowser.nextPage')}
          aria-disabled={atEnd || undefined}
          size="sm"
          className={atEnd ? `${PAGER_CONTROL} opacity-disabled` : PAGER_CONTROL}
          onClick={() => {
            if (!atEnd) onPageChange(page + 1);
          }}
        />
      </div>
    </nav>
  );
}
