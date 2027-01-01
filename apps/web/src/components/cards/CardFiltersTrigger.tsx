import { SlidersHorizontal } from 'lucide-react';
import type { ComponentProps } from 'react';
import { useTranslation } from 'react-i18next';

import { Badge, Button } from '@decksmith/web-ui';

/**
 * The "Filters" button of the card browser, with its active-filter count. It is the drawer's
 * trigger: the drawer renders it and adds the trigger's own props (press, expanded state, ref),
 * which pass through to the button.
 *
 * The count lives in the accessible name (not in the `aria-hidden` badge, nor in a
 * patchily-supported `aria-description`), so assistive tech announces "Filters, 2 active filters".
 *
 * @param activeCount - The number of active filters; 0 shows no badge.
 * @param wide - The seeded viewport shape: the "Filters" label is visible when wide, and read by
 *   assistive tech only at phone width (icon + badge).
 */
export function CardFiltersTrigger({
  activeCount,
  wide,
  ...props
}: { activeCount: number; wide: boolean } & Omit<
  ComponentProps<typeof Button>,
  'children' | 'variant' | 'size' | 'startIcon' | 'touch' | 'className'
>) {
  const { t } = useTranslation('common');
  return (
    <Button
      {...props}
      variant="secondary"
      startIcon={<SlidersHorizontal />}
      aria-label={
        activeCount > 0
          ? t('cardBrowser.filtersWithCount', { count: activeCount })
          : t('cardBrowser.filters')
      }
      size="sm"
      touch
      className="relative shrink-0 px-3"
    >
      <span className={wide ? '' : 'sr-only'}>{t('cardBrowser.filters')}</span>
      {activeCount > 0 ? (
        <Badge
          variant="count"
          size="sm"
          aria-hidden="true"
          className="pointer-events-none absolute -top-1 -right-1 ring-2 ring-surface"
        >
          {activeCount}
        </Badge>
      ) : null}
    </Button>
  );
}
