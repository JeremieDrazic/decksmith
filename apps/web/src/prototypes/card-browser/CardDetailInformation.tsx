import { ArrowRight } from 'lucide-react';
import { Heading, ManaSymbol, Text } from '@decksmith/web-ui';
import { EditionIcon } from './EditionIcon';
import { CardCopyBadges } from './CardCopyBadges';
import type { FolioBindings } from './use-folio-model/use-folio-model';
import { CardDetailDecks } from './CardDetailDecks';
import { CardDetailIdentity } from './CardDetailIdentity';
/** Groups Oracle text, printing metadata and collection context with consistent spacing. */
export function CardDetailInformation({ model }: { model: FolioBindings }) {
  const { t, card, printLink, editionScroll, setEditionsOpen, loading, placeholder, price } = model;
  return (
    <div className="min-w-0 lg:pt-7">
      <CardDetailIdentity model={model} />
      <div {...placeholder} className="flow-root">
        <div className="relative mb-6 py-3 lg:my-6 lg:py-3">
          <div
            className={card.rulings?.length ? 'mb-2 flex flex-wrap items-center gap-x-3' : 'hidden'}
          >
            {card.rulings?.length ? (
              <a
                href="#card-rulings-title"
                onClick={(event) => {
                  event.preventDefault();
                  const title = document.querySelector<HTMLElement>('#card-rulings-title');
                  title?.focus({ preventScroll: true });
                  title?.scrollIntoView({ block: 'start' });
                }}
                className="inline-flex min-h-11 items-center gap-1 rounded-interactive text-sm text-accent-text outline-none hover:underline focus-visible:ring-2 focus-visible:ring-border-focus lg:min-h-6"
              >
                {t('cardBrowser.jumpToRules', { count: card.rulings.length })}
                <ArrowRight className="size-3 rotate-90" aria-hidden="true" />
              </a>
            ) : null}
          </div>
          <Text as="p" className="max-w-prose whitespace-pre-line">
            {[...(card.oracleText ?? '').matchAll(/\{[^{}]+\}|[^{}]+|[{}]/g)].map(
              ({ 0: part, index }) =>
                part.startsWith('{') && part.endsWith('}') ? (
                  <span key={index} className="inline-flex align-middle">
                    <ManaSymbol symbol={part.slice(1, -1)} size="sm" />
                  </span>
                ) : (
                  part
                )
            )}
          </Text>
        </div>
        <section className="border-t border-border-subtle pt-6" aria-labelledby="card-print-title">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Heading as="h2" size="xl" id="card-print-title">
              {t('cardBrowser.printDetails')}
            </Heading>
            <a
              ref={printLink}
              href={`#editions-${card.oracleId}`}
              onClick={(event) => {
                event.preventDefault();
                editionScroll.current = window.scrollY;
                setEditionsOpen(true);
                window.scrollTo({ top: 0 });
              }}
              className="inline-flex min-h-11 items-center gap-2 rounded-interactive text-accent-text outline-none hover:underline focus-visible:ring-2 focus-visible:ring-border-focus md:min-h-6"
            >
              <Text size="sm">{t('cardBrowser.allEditions')}</Text>
              <ArrowRight className="size-3" aria-hidden="true" />
            </a>
          </div>
          <div className="mt-4 flex min-w-0 items-center gap-2">
            {loading ? (
              <span className="inline-block size-4 shrink-0" />
            ) : (
              <EditionIcon code={card.setCode} />
            )}
            <Text as="p" size="sm" weight="medium">
              {card.setName}
            </Text>
          </div>
          <dl className="mt-3 grid gap-3 text-sm">
            <div className="flex items-baseline justify-between gap-4">
              <dt className="shrink-0 text-text-muted">{t('cardBrowser.printReference')}</dt>
              <dd className="text-right font-mono">
                {card.setCode.toUpperCase()} #{card.collectorNumber}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="shrink-0 text-text-muted">{t('cardBrowser.illustrator')}</dt>
              <dd className="text-right">{card.artist}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-text-muted">{t('cardBrowser.printPrice')}</dt>
              <dd className="shrink-0 text-right font-mono">{price(card.price)}</dd>
            </div>
          </dl>
        </section>
        {card.owned > 0 || card.proxies > 0 ? (
          <section className="mt-6 py-2">
            <Heading as="h2" size="xl">
              {t('cardBrowser.allPrintsStock')}
            </Heading>
            <div className="mt-3">
              <CardCopyBadges card={card} />
            </div>
          </section>
        ) : null}
        <CardDetailDecks model={model} />
      </div>
    </div>
  );
}
