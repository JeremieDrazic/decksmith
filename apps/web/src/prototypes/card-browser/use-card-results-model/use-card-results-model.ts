import { useTranslation } from 'react-i18next';
import { useMediaQuery, BREAKPOINTS } from '@decksmith/web-ui';
import type { PrototypeCard, CardResultsProps } from '../card-browser.types';
/** Derives presentation flags for the result views. */
export function useCardResultsModel({
  cards,
  savedIds,
  toggleSaved,
  view,
  auraStyle,
  onSelect,
  loading = false,
  sort,
  descending,
  onSort,
}: CardResultsProps) {
  const { t, i18n } = useTranslation('common');
  const wide = useMediaQuery(BREAKPOINTS.md);
  const compact = view === 'compact';
  const panel = auraStyle === 'panel';
  const price = (card: PrototypeCard) =>
    card.price === null
      ? t('cardBrowser.unknownPrice')
      : new Intl.NumberFormat(i18n.language, { style: 'currency', currency: 'EUR' }).format(
          Number(card.price)
        );
  return {
    cards,
    savedIds,
    toggleSaved,
    view,
    auraStyle,
    onSelect,
    loading,
    sort,
    descending,
    onSort,
    t,
    wide,
    compact,
    panel,
    price,
  };
}
export type ResultBindings = ReturnType<typeof useCardResultsModel>;
