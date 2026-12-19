import { useState, type FocusEvent, type PointerEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useMediaQuery, BREAKPOINTS } from '@decksmith/web-ui';
import type { PrototypeCard, CardResultsProps } from '../card-browser.types';
/** Derives presentation flags and tracks the optional local atmosphere target. */
export function useCardResultsModel({
  cards,
  savedIds,
  toggleSaved,
  view,
  auraStyle,
  smokeStyle,
  onSelect,
  loading = false,
  sort,
  descending,
  onSort,
}: CardResultsProps) {
  const { t, i18n } = useTranslation('common');
  const [mist, setMist] = useState<{ target: HTMLElement; card: PrototypeCard } | null>(null);
  const wide = useMediaQuery(BREAKPOINTS.md);
  const compact = view === 'compact';
  const panel = auraStyle === 'panel';
  const smoke = !loading && auraStyle === 'ribbon';
  function enterMist(
    event: Pick<PointerEvent<HTMLLIElement>, 'currentTarget'>,
    card: PrototypeCard
  ) {
    setMist({ target: event.currentTarget, card });
  }
  function focusMist(event: Pick<FocusEvent<HTMLLIElement>, 'currentTarget'>, card: PrototypeCard) {
    setMist({ target: event.currentTarget, card });
  }
  function leaveMist() {
    setMist(null);
  }
  function blurMist(event: Pick<FocusEvent<HTMLLIElement>, 'currentTarget' | 'relatedTarget'>) {
    if (!event.currentTarget.contains(event.relatedTarget)) setMist(null);
  }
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
    smokeStyle,
    onSelect,
    loading,
    sort,
    descending,
    onSort,
    t,
    wide,
    compact,
    panel,
    smoke,
    mist,
    enterMist,
    focusMist,
    leaveMist,
    blurMist,
    price,
  };
}
export type ResultBindings = ReturnType<typeof useCardResultsModel>;
