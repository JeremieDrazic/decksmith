import { ArrowLeft, ImageOff } from 'lucide-react';
import { Badge, Skeleton, Heading, Text } from '@decksmith/web-ui';
import { EditionIcon } from './EditionIcon';
import type { FolioBindings } from './use-folio-model/use-folio-model';
import { PrintPreview } from './PrintPreview';
/** Renders alternative printings with matching metadata and print zoom. */
export function CardEditionsView({ model }: { model: FolioBindings }) {
  const { t, card, editionHeading, loading, placeholder, wide, price, closeEditions } = model;

  const alternatives = card.otherPrints;
  return (
    <section aria-label={t('cardBrowser.editionsFor', { name: card.name })}>
      <button
        type="button"
        onClick={closeEditions}
        className="mb-5 inline-flex min-h-11 items-center gap-2 rounded-interactive text-text-muted outline-none hover:text-text focus-visible:ring-2 focus-visible:ring-border-focus md:min-h-6"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        <Text size="sm">{t('cardBrowser.backToCard')}</Text>
      </button>
      <div
        ref={editionHeading}
        tabIndex={-1}
        className="rounded-interactive outline-none focus-visible:ring-2 focus-visible:ring-border-focus"
      >
        <Text as="p" size="sm" tone="muted" className="mb-2">
          {card.name}
        </Text>
        <Heading as="h1" size="3xl">
          {t('cardBrowser.editions')}
        </Heading>
      </div>
      {loading ? (
        <span role="status" className="sr-only">
          {t('cardBrowser.editionsLoading')}
        </span>
      ) : null}
      <ul
        {...placeholder}
        className="mt-6 grid items-stretch gap-4 @min-[46rem]/browser:grid-cols-3"
      >
        {[card, ...alternatives].map((print, index) => (
          <li
            key={`${print.setCode}-${print.collectorNumber}`}
            className="flex items-center gap-4 rounded-surface bg-surface p-3 @min-[46rem]/browser:flex-col @min-[46rem]/browser:items-start @min-[46rem]/browser:p-5"
          >
            <div className="w-24 shrink-0 @min-[46rem]/browser:mx-auto @min-[46rem]/browser:w-full @min-[46rem]/browser:max-w-60">
              {loading ? (
                <Skeleton className="aspect-[488/680] w-full" />
              ) : print.imageUrl ? (
                <PrintPreview
                  src={print.imageUrl}
                  label={t('cardBrowser.printZoom', {
                    name: card.name,
                    code: print.setCode.toUpperCase(),
                    number: print.collectorNumber,
                  })}
                >
                  <img
                    src={print.imageUrl}
                    alt=""
                    width={488}
                    height={680}
                    className="w-full rounded-interactive shadow-card-rest @min-[46rem]/browser:rounded-surface"
                  />
                </PrintPreview>
              ) : (
                <div className="grid aspect-[488/680] place-items-center rounded-surface bg-surface-raised">
                  <ImageOff aria-label={t('cardBrowser.noImage')} />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-1 @min-[46rem]/browser:w-full">
              <Text as="p" size={wide ? 'sm' : 'base'} weight="medium">
                {print.setName}
              </Text>
              <Text
                as="p"
                size={wide ? 'xs' : 'sm'}
                mono
                tone="muted"
                className="flex items-center gap-1.5"
              >
                {loading ? (
                  <span className="size-4 shrink-0" />
                ) : (
                  <EditionIcon code={print.setCode} />
                )}
                {print.setCode.toUpperCase()} #{print.collectorNumber}
              </Text>
              <Text as="p" size={wide ? 'xs' : 'sm'} tone="muted">
                {print.artist}
              </Text>
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <Text size="sm" mono>
                  {price(print.price)}
                </Text>
                {index === 0 ? (
                  <Badge size={wide ? 'sm' : 'md'} tone="accent">
                    {t('cardBrowser.currentEdition')}
                  </Badge>
                ) : null}
              </div>
            </div>
          </li>
        ))}
      </ul>
      {!loading && alternatives.length === 0 ? (
        <Text as="p" size="sm" tone="muted" className="mt-5">
          {t('cardBrowser.noOtherEditions')}
        </Text>
      ) : null}
    </section>
  );
}
