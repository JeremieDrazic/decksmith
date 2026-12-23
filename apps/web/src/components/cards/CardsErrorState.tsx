import { WifiOff } from 'lucide-react';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, Heading, Text } from '@decksmith/web-ui';

/**
 * Shown when the search request fails. Announced as an alert, keeps the search
 * chrome above it, and offers a retry that refetches the current query.
 *
 * @param onRetry - Refetches the current search.
 */
export function CardsErrorState({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation('common');
  const titleId = useId();

  return (
    <section
      role="alert"
      aria-labelledby={titleId}
      className="relative isolate flex min-h-72 flex-col items-center justify-center gap-4 overflow-hidden rounded-surface bg-surface px-6 py-8 text-center md:min-h-88"
    >
      <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-error" />
      <span
        aria-hidden="true"
        className="flex size-12 items-center justify-center rounded-badge bg-error-subtle text-error-text md:size-16"
      >
        <WifiOff className="size-7 md:size-8" />
      </span>
      <div className="max-w-prose space-y-2">
        <Heading as="h2" id={titleId} size="xl">
          {t('cardBrowser.errorTitle')}
        </Heading>
        <Text as="p" size="sm" tone="muted">
          {t('cardBrowser.errorHelp')}
        </Text>
      </div>
      <Button onClick={onRetry} className="min-h-11 md:min-h-0">
        {t('cardBrowser.retry')}
      </Button>
    </section>
  );
}
