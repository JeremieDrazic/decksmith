import { Heading, Text } from '@decksmith/web-ui';
import type { FolioBindings } from './use-folio-model/use-folio-model';

/** Places dated card rulings below the full-width legality section. */
export function CardDetailRulings({ model }: { model: FolioBindings }) {
  const { t, i18n, card, placeholder } = model;
  return (
    <>
      {' '}
      {card.rulings ? (
        <section
          {...placeholder}
          aria-labelledby="card-rulings-title"
          className="mt-10 border-t border-border-subtle pt-8"
        >
          <Heading as="h2" id="card-rulings-title" tabIndex={-1} className="scroll-mt-20" size="xl">
            {t('cardBrowser.rulings')}
          </Heading>
          {card.rulings.length > 0 ? (
            card.rulings.map((ruling) => (
              <div
                key={ruling.date}
                className="mt-4 grid gap-3 rounded-surface bg-surface p-4 md:grid-cols-[10rem_minmax(0,1fr)]"
              >
                <Text as="p" size="xs" tone="muted" className="mb-3 md:mb-0">
                  <time dateTime={ruling.date}>
                    {new Intl.DateTimeFormat(i18n.language, {
                      dateStyle: 'long',
                      timeZone: 'UTC',
                    }).format(new Date(ruling.date))}
                  </time>
                </Text>
                <Text as="p" size="sm">
                  {t(`cardBrowser.${ruling.key}`)}
                </Text>
                <a
                  className="mt-3 inline-flex min-h-11 md:col-start-2 md:min-h-6 items-center rounded-interactive text-accent-text underline outline-none focus-visible:ring-2 focus-visible:ring-border-focus"
                  href={ruling.source}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Text size="xs">{t('cardBrowser.rulingSource')}</Text>
                </a>
              </div>
            ))
          ) : (
            <Text as="p" size="sm" tone="muted" className="mt-3">
              {t('cardBrowser.noRulings')}
            </Text>
          )}
        </section>
      ) : null}
    </>
  );
}
