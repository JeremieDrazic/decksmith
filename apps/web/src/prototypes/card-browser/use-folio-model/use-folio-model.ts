import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useMediaQuery, BREAKPOINTS } from '@decksmith/web-ui';
import type { BrowserState, PrototypeCard } from '../card-browser.types';
/** Coordinates detail/printing state and synchronizes heading focus after DOM commits. */
export function useFolioModel({
  card,
  onBack,
  detailState,
  editionsState,
}: {
  card: PrototypeCard;
  onBack: () => void;
  detailState: BrowserState;
  editionsState: BrowserState;
}) {
  const { t, i18n } = useTranslation('common');
  const heading = useRef<HTMLDivElement>(null);
  const editionHeading = useRef<HTMLDivElement>(null);
  const printLink = useRef<HTMLAnchorElement>(null);
  const editionScroll = useRef(0);
  const [editionsOpen, setEditionsOpen] = useState(false);
  const [detailRetried, setDetailRetried] = useState(false);
  const [editionsRetried, setEditionsRetried] = useState(false);
  const currentState = editionsOpen
    ? editionsRetried
      ? 'ready'
      : editionsState
    : detailRetried
      ? 'ready'
      : detailState;
  const loading = currentState === 'loading';
  const unavailable = currentState === 'empty' || currentState === 'error';
  const placeholder = {
    inert: loading,
    'aria-hidden': loading || undefined,
    'data-folio-loading': loading || undefined,
  };
  const wide = useMediaQuery(BREAKPOINTS.lg);
  useEffect(() => {
    (editionsOpen ? editionHeading.current : heading.current)?.focus({ preventScroll: true });
  }, [card.oracleId, editionsOpen, currentState]);
  const currency = new Intl.NumberFormat(i18n.language, { style: 'currency', currency: 'EUR' });
  const price = (value: PrototypeCard['price']) =>
    value === null ? t('cardBrowser.unknownPrice') : currency.format(Number(value));
  function closeEditions() {
    setEditionsOpen(false);
    requestAnimationFrame(() => {
      printLink.current?.focus({ preventScroll: true });
      window.scrollTo({ top: editionScroll.current });
    });
  }

  return {
    t,
    i18n,
    card,
    onBack,
    detailState,
    editionsState,
    heading,
    editionHeading,
    printLink,
    editionScroll,
    editionsOpen,
    setEditionsOpen,
    setDetailRetried,
    setEditionsRetried,
    currentState,
    loading,
    unavailable,
    placeholder,
    wide,
    price,
    closeEditions,
  };
}
export type FolioBindings = ReturnType<typeof useFolioModel>;
