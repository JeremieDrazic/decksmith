import { ArrowLeft } from 'lucide-react';
import { Button, Heading, Text } from '@decksmith/web-ui';
import type { FolioBindings } from './use-folio-model/use-folio-model';

/** Keeps retry and return actions available when detail or editions fail. */
export function CardDetailUnavailable({ model }: { model: FolioBindings }) {
  const {
    t,
    card,
    onBack,
    heading,
    editionHeading,
    editionsOpen,
    setDetailRetried,
    setEditionsRetried,
    currentState,
    closeEditions,
  } = model;

  const failed = currentState === 'error';
  const title = editionsOpen
    ? t(failed ? 'cardBrowser.editionsError' : 'cardBrowser.editionsEmpty')
    : t(failed ? 'cardBrowser.detailError' : 'cardBrowser.detailEmpty');
  return (
    <section className="relative grid min-h-72 place-content-center justify-items-center gap-4 overflow-hidden rounded-surface bg-surface p-6 text-center">
      {failed ? (
        <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-error" />
      ) : null}
      <Text tone="muted">{card.name}</Text>
      <div
        ref={editionsOpen ? editionHeading : heading}
        tabIndex={-1}
        role={failed ? 'alert' : 'status'}
        className="outline-none"
      >
        <Heading as="h1" size="2xl">
          {title}
        </Heading>
      </div>
      {failed ? (
        <Button
          className="min-h-11"
          onClick={() => (editionsOpen ? setEditionsRetried(true) : setDetailRetried(true))}
        >
          {t('cardBrowser.retry')}
        </Button>
      ) : null}
      <Button
        className="min-h-11"
        variant="ghost"
        startIcon={<ArrowLeft />}
        onClick={editionsOpen ? closeEditions : onBack}
      >
        {t(editionsOpen ? 'cardBrowser.backToCard' : 'cardBrowser.back')}
      </Button>
    </section>
  );
}
