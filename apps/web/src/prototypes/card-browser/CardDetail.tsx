import {
  Ban,
  Check,
  X,
  TriangleAlert,
  ArrowLeft,
  ArrowRight,
  ImageOff,
  Layers,
  ZoomIn,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Badge,
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
  Button,
  Skeleton,
  Drawer,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
  Heading,
  ManaCost,
  ManaSymbol,
  RarityBadge,
  Text,
  useMediaQuery,
  BREAKPOINTS,
} from '@decksmith/web-ui';

import type { LegalityStatus } from '@decksmith/schema/card/card';
import { EditionIcon } from './EditionIcon';
import { CardCopyBadges } from './CardCopyBadges';
import { cardAura } from './card-aura';
import type { BrowserState, PrototypeCard } from './card-browser.types';
import './card-folio.css';

const PRIMARY_FORMATS = ['commander', 'modern', 'standard', 'pioneer', 'vintage', 'legacy'];
const FORMAT_NAMES: Record<string, string> = {
  standardbrawl: 'Standard Brawl',
  competitivebrawl: 'Competitive Brawl',
  paupercommander: 'Pauper Commander',
  duel: 'Duel Commander',
  oldschool: 'Old School',
  predh: 'PreDH',
  tlr: 'TLR',
  penny: 'Penny Dreadful',
};
const STATUS = {
  legal: { icon: Check, tone: 'text-success-text' },
  not_legal: { icon: X, tone: 'text-text-muted' },
  banned: { icon: Ban, tone: 'text-error-text' },
  restricted: { icon: TriangleAlert, tone: 'text-warning-text' },
} as const satisfies Record<LegalityStatus, { icon: typeof Check; tone: string }>;

function CardLegalities({ legalities }: Pick<PrototypeCard, 'legalities'>) {
  const { t } = useTranslation('common');
  const [expanded, setExpanded] = useState(false);
  const desktop = useMediaQuery(BREAKPOINTS.md);
  const formats = Object.keys(legalities);
  const primary = PRIMARY_FORMATS.slice(0, desktop ? 6 : 3).filter((key) => legalities[key]);
  const others = formats.filter((key) => !primary.includes(key)).sort();
  function entries(keys: string[]) {
    return (
      <dl className="grid gap-x-6 @min-[26rem]/formats:grid-cols-2">
        {keys.map((key) => {
          const status = legalities[key];
          if (!status) return null;
          const { icon: Icon, tone } = STATUS[status];
          return (
            <div
              key={key}
              className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 border-b border-border-subtle py-2"
            >
              <dt className="text-sm">
                {FORMAT_NAMES[key] ?? key.charAt(0).toUpperCase() + key.slice(1)}
              </dt>
              <dd className={`inline-flex items-center gap-1 text-xs font-medium ${tone}`}>
                <Icon
                  aria-hidden="true"
                  className={status === 'not_legal' ? 'size-3.5 text-error-text' : 'size-3.5'}
                />
                {t(`cardBrowser.legalStatus.${status}`)}
              </dd>
            </div>
          );
        })}
      </dl>
    );
  }
  return (
    <section
      aria-labelledby="format-title"
      className="@container/formats mt-8 border-t border-border-subtle pt-6"
    >
      <Heading as="h2" size="xl" id="format-title" className="mb-2">
        {t('cardBrowser.legalities')}
      </Heading>
      {formats.length === 0 ? (
        <Text size="sm" tone="muted">
          {t('cardBrowser.unknownFormats')}
        </Text>
      ) : (
        entries(primary)
      )}
      {others.length > 0 ? (
        <Collapsible open={expanded} onOpenChange={setExpanded}>
          <CollapsibleTrigger className="mt-1 min-h-11 cursor-pointer justify-between px-3 text-accent-text md:min-h-8">
            {expanded
              ? t('cardBrowser.fewerFormats')
              : t('cardBrowser.allFormats', { count: formats.length })}
          </CollapsibleTrigger>
          <CollapsiblePanel className="px-0">{entries(others)}</CollapsiblePanel>
        </Collapsible>
      ) : null}
    </section>
  );
}

function PrintPreview({
  src,
  label,
  children,
}: {
  src: string;
  label: string;
  children: React.ReactNode;
}) {
  const { t } = useTranslation('common');
  return (
    <Drawer side="bottom">
      <DrawerTrigger
        aria-label={label}
        className="relative block cursor-zoom-in rounded-surface outline-none focus-visible:ring-2 focus-visible:ring-border-focus"
      >
        {children}
        <span
          className="absolute -bottom-1 -right-1 grid size-7 place-items-center rounded-full bg-surface-raised text-text shadow-popover"
          aria-hidden="true"
        >
          <ZoomIn className="size-4" />
        </span>
      </DrawerTrigger>
      <DrawerContent
        closeLabel={t('actions.close')}
        className="mx-auto max-h-[96dvh] max-w-lg px-3 pb-4"
      >
        <DrawerTitle className="sr-only">{label}</DrawerTitle>
        <img
          src={src}
          alt={label}
          width={488}
          height={680}
          className="mx-auto max-h-[calc(96dvh-5rem)] w-full rounded-surface object-contain"
        />
      </DrawerContent>
    </Drawer>
  );
}

/** An illustration-led folio with readable rules and distinct original, proxy and deck context. */
export function CardDetail({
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

  const backNavigation = (
    <nav aria-label={t('cardBrowser.cardNavigation')} className="-mt-3 mb-1 lg:mt-0 lg:mb-4">
      <button
        type="button"
        aria-label={t('cardBrowser.back')}
        onClick={onBack}
        className="inline-flex min-h-11 items-center gap-2 rounded-interactive text-text-muted outline-none hover:text-text focus-visible:ring-2 focus-visible:ring-border-focus md:min-h-6"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        <Text size="xs">{t('cardBrowser.backShort')}</Text>
      </button>
    </nav>
  );
  const identity = (
    <div>
      {wide ? backNavigation : null}
      <div
        {...placeholder}
        ref={heading}
        tabIndex={-1}
        className="flex min-w-0 items-center justify-between gap-3 rounded-interactive outline-none focus-visible:ring-2 focus-visible:ring-border-focus"
      >
        <Heading
          as="h1"
          size={wide ? '4xl' : '2xl'}
          title={card.name}
          className="min-w-0 flex-1 truncate lg:overflow-visible lg:whitespace-normal"
        >
          {card.name}
        </Heading>
        <ManaCost cost={card.manaCost ?? ''} size={wide ? 'lg' : 'md'} className="shrink-0" />
      </div>
      <div {...placeholder} className="mt-2 flex flex-wrap items-center gap-2 lg:mt-5 lg:gap-3">
        <Text tone="muted">{card.typeLine}</Text>
        <Badge size="sm">
          <RarityBadge rarity={card.rarity} size="sm" className="size-2" aria-hidden="true" />
          {t(`cardBrowser.rarities.${card.rarity}`)}
        </Badge>
      </div>
    </div>
  );

  function closeEditions() {
    setEditionsOpen(false);
    requestAnimationFrame(() => {
      printLink.current?.focus({ preventScroll: true });
      window.scrollTo({ top: editionScroll.current });
    });
  }

  if (unavailable) {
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
  if (editionsOpen) {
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

  return (
    <section aria-label={card.name} aria-busy={loading || undefined}>
      {loading ? (
        <span role="status" className="sr-only">
          {t('cardBrowser.detailLoading')}
        </span>
      ) : null}
      <div>
        {wide ? null : <div className="mb-3">{backNavigation}</div>}
        <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-14">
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
              <div
                aria-hidden="true"
                className="absolute inset-5 border border-border/50 sm:inset-8"
              />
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
                  <PrintPreview
                    src={card.imageUrl}
                    label={t('cardBrowser.enlarge', { name: card.name })}
                  >
                    {image}
                  </PrintPreview>
                )
              ) : (
                <div className="flex aspect-[488/680] w-[clamp(7rem,45dvh_-_11rem,14rem)] items-center justify-center rounded-surface bg-surface lg:w-full lg:max-w-80">
                  <ImageOff
                    className="size-10 text-text-muted"
                    aria-label={t('cardBrowser.noImage')}
                  />
                </div>
              )}
            </div>
          </div>
          <div className="min-w-0 lg:pt-7">
            {identity}
            <div {...placeholder} className="flow-root">
              <div className="relative mb-6 py-3 lg:my-6 lg:py-3">
                <div
                  className={
                    card.rulings?.length ? 'mb-2 flex flex-wrap items-center gap-x-3' : 'hidden'
                  }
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
              <section
                className="border-t border-border-subtle pt-6"
                aria-labelledby="card-print-title"
              >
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
              <div className="mt-6 border-t border-border-subtle pt-6">
                <Heading as="h2" size="xl" weight="semibold">
                  {card.decks.length > 0
                    ? t('cardBrowser.usedInDecks', { count: card.decks.length })
                    : t('cardBrowser.deckSection')}
                </Heading>
                {card.decks.length > 0 ? (
                  <>
                    <Text as="p" size="sm" tone="muted" className="mt-2">
                      {t('cardBrowser.deckDemand')}
                    </Text>
                    <ul className="mt-3 space-y-1">
                      {card.decks.map((deck) => (
                        <li key={deck.id} className="flex items-center gap-4 py-3">
                          <span
                            className={`relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-interactive bg-linear-to-br ${cardAura(card.colors)}`}
                          >
                            {!loading && deck.artUrl ? (
                              <img
                                src={deck.artUrl}
                                alt=""
                                className="absolute inset-0 h-full w-full object-cover opacity-70"
                              />
                            ) : null}
                            <Layers className="relative size-5 text-text" aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <Text as="p" size="sm" weight="medium">
                              {deck.name}
                            </Text>
                            <Text as="p" size="xs" tone="muted">
                              Commander
                            </Text>
                          </span>
                          <Text size="sm" mono>
                            ×{deck.quantity}
                          </Text>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <Text as="p" size="sm" tone="muted" className="mt-4">
                    {t('cardBrowser.noDecks')}
                  </Text>
                )}
              </div>
            </div>
          </div>
        </div>
        <CardLegalities legalities={card.legalities} />
        {card.rulings ? (
          <section
            {...placeholder}
            aria-labelledby="card-rulings-title"
            className="mt-10 border-t border-border-subtle pt-8"
          >
            <Heading
              as="h2"
              id="card-rulings-title"
              tabIndex={-1}
              className="scroll-mt-20"
              size="xl"
            >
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
      </div>
    </section>
  );
}
