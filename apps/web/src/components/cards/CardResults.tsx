import { useTranslation } from 'react-i18next';

import type { CardSearchResult } from '@decksmith/schema/card/card';
import { BREAKPOINTS, useMediaQuery } from '@decksmith/web-ui';

import { CARD_GRID_CLASS } from './card-grid-class';
import { CardListItem } from './CardListItem';
import { CardTile } from './CardTile';

/**
 * The browse results, in the reviewed reference's two responsive shapes: a gallery
 * grid of {@link CardTile} panels from the `md` breakpoint up, and a vertical list of
 * {@link CardListItem} rows below it. Purely presentational — pagination, loading and
 * empty/error states are the route's responsibility.
 *
 * The layout follows the live viewport (`useMediaQuery`), matching the reference; on
 * the server it renders the mobile list and upgrades to the grid once a wide viewport
 * is known, so there is no hydration mismatch.
 *
 * @param results - The current page of card search results.
 */
export function CardResults({ results }: { results: CardSearchResult[] }) {
  const { t } = useTranslation('common');
  const wide = useMediaQuery(BREAKPOINTS.md);

  return (
    <ul aria-label={t('cardBrowser.results')} className={wide ? CARD_GRID_CLASS : 'space-y-4'}>
      {results.map((result) =>
        wide ? (
          <CardTile key={result.oracleId} result={result} />
        ) : (
          <CardListItem key={result.oracleId} result={result} />
        )
      )}
    </ul>
  );
}
