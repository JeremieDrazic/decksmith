import { useTranslation } from 'react-i18next';

import type { CardSearchResult } from '@decksmith/schema/card/card';

import { CARD_GRID_CLASS } from './card-grid-class';
import { CardTile } from './CardTile';

/**
 * The browse results grid: one {@link CardTile} per card, in the shared gallery
 * geometry. Purely presentational — pagination, loading and empty/error states
 * are the route's responsibility.
 *
 * @param results - The current page of card search results.
 */
export function CardGrid({ results }: { results: CardSearchResult[] }) {
  const { t } = useTranslation('common');

  return (
    <ul aria-label={t('cardBrowser.results')} className={CARD_GRID_CLASS}>
      {results.map((result) => (
        <CardTile key={result.oracleId} result={result} />
      ))}
    </ul>
  );
}
