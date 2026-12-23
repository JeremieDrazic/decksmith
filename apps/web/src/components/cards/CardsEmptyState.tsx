import { Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button, Heading, Text } from '@decksmith/web-ui';

/**
 * Shown when a search returns no cards. Keeps the search/filter chrome above it and
 * offers a single recovery action: clear the query and filters.
 *
 * @param onClear - Clears the query and all filters, back to browsing everything.
 */
export function CardsEmptyState({ onClear }: { onClear: () => void }) {
  const { t } = useTranslation('common');

  return (
    <div className="flex min-h-80 flex-col items-center justify-center gap-4 text-center">
      <Search className="size-8 text-text-muted" aria-hidden="true" />
      <Heading as="h2" size="xl">
        {t('cardBrowser.emptyTitle')}
      </Heading>
      <Text as="p" size="sm" tone="muted" className="max-w-prose">
        {t('cardBrowser.emptyHelp')}
      </Text>
      <Button variant="secondary" onClick={onClear} className="min-h-11 md:min-h-0">
        {t('cardBrowser.clearAll')}
      </Button>
    </div>
  );
}
