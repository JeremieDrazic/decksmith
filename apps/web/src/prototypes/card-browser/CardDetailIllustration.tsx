import { ImageOff } from 'lucide-react';
import { Skeleton } from '@decksmith/web-ui';
import { cardAura } from './card-aura';
import type { FolioBindings } from './use-folio-model/use-folio-model';
import { PrintPreview } from './PrintPreview';
/** Keeps the left folio column dedicated to the reviewed illustration treatment. */
export function CardDetailIllustration({ model }: { model: FolioBindings }) {
  const { t, card, loading, placeholder } = model;
  const imageClass =
    'relative w-[clamp(7rem,45dvh_-_11rem,14rem)] -rotate-3 rounded-surface shadow-overlay lg:w-full lg:max-w-80';
  const image = loading ? (
    <Skeleton className={`aspect-[488/680] ${imageClass}`} />
  ) : card.imageUrl ? (
    <img
      src={card.imageUrl}
      data-card-detail-image="true"
      alt={card.name}
      width={488}
      height={680}
      className={imageClass}
    />
  ) : null;

  return (
    <div {...placeholder} className="min-w-0 lg:sticky lg:top-20">
      <div className="relative isolate flex items-center justify-center overflow-hidden px-8 py-7 lg:min-h-140 lg:px-14 lg:py-12">
        <div
          aria-hidden="true"
          className={`absolute inset-0 -z-10 bg-linear-to-br ${cardAura(card.colors)}`}
        />
        {!loading && card.artUrl ? (
          <img
            src={card.artUrl}
            alt=""
            aria-hidden="true"
            className="card-folio-art absolute inset-0 -z-10 h-full w-full object-cover opacity-25"
          />
        ) : null}
        <div aria-hidden="true" className="absolute inset-5 border border-border/50 sm:inset-8" />
        <div
          aria-hidden="true"
          className="absolute top-5 left-5 h-12 w-12 border-t border-l border-accent-border sm:top-8 sm:left-8"
        />
        <div
          aria-hidden="true"
          className="absolute right-5 bottom-5 h-12 w-12 border-r border-b border-accent-border sm:right-8 sm:bottom-8"
        />
        {card.imageUrl ? (
          loading ? (
            image
          ) : (
            <PrintPreview src={card.imageUrl} label={t('cardBrowser.enlarge', { name: card.name })}>
              {image}
            </PrintPreview>
          )
        ) : (
          <div className="flex aspect-[488/680] w-[clamp(7rem,45dvh_-_11rem,14rem)] items-center justify-center rounded-surface bg-surface lg:w-full lg:max-w-80">
            <ImageOff className="size-10 text-text-muted" aria-label={t('cardBrowser.noImage')} />
          </div>
        )}
      </div>
    </div>
  );
}
