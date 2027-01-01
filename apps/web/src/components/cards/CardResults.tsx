import { memo } from 'react';
import { useTranslation } from 'react-i18next';

import type { CardSearchResult } from '@decksmith/schema/card/card';

import { CARD_GRID_CLASS } from './card-grid-class';
import { CardListItem } from './CardListItem';
import { CardTile } from './CardTile';

/**
 * The browse results, in the reviewed reference's two responsive shapes: a gallery
 * grid of {@link CardTile} panels when `wide`, and a vertical list of
 * {@link CardListItem} rows otherwise. Purely presentational — pagination, loading and
 * empty/error states are the route's responsibility.
 *
 * The caller decides the shape (`wide`) and seeds it from the shell's viewport cookie,
 * so a single layout is rendered — server and client agree on the first paint (no
 * flash) and there is no duplicated result in the DOM.
 *
 * A `memo` by hand: the page renders it inside the conditional that picks between the loading,
 * error, empty and ready states, which the compiler caches as one value. Without it the twenty
 * tiles render again when the page only dims them for a load (coding-rules.md § Re-renders, rule 4).
 *
 * @param results - The current page of card search results.
 * @param wide - Render the gallery grid (true) or the mobile list (false).
 */
export const CardResults = memo(function CardResults({
  results,
  wide,
}: {
  results: CardSearchResult[];
  wide: boolean;
}) {
  const { t } = useTranslation('common');

  if (wide) {
    return (
      <ul aria-label={t('cardBrowser.results')} className={CARD_GRID_CLASS}>
        {results.map((result, index) => (
          <CardTile key={result.oracleId} result={result} priority={index === 0} />
        ))}
      </ul>
    );
  }

  return (
    <ul aria-label={t('cardBrowser.results')} className="space-y-4">
      {results.map((result, index) => (
        <CardListItem key={result.oracleId} result={result} priority={index === 0} />
      ))}
    </ul>
  );
});
