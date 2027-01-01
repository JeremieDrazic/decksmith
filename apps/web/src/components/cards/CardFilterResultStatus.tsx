import { useTranslation } from 'react-i18next';

import { Text } from '@decksmith/web-ui';

/**
 * The live result count of the filter drawer, for assistive tech only: it says how many cards the
 * current filters give, each time a filter changes, without the user leaving the panel.
 *
 * @param resultCount - The number of results the current filters produce.
 */
export function CardFilterResultStatus({ resultCount }: { resultCount: number }) {
  const { t } = useTranslation('common');
  return (
    <Text role="status" className="sr-only">
      {resultCount === 0
        ? t('cardBrowser.noResults')
        : t('cardBrowser.resultCount', { count: resultCount })}
    </Text>
  );
}
