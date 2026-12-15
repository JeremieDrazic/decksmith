import { useState, type FocusEvent, type PointerEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Ellipsis,
  Eye,
  ImageOff,
  Layers,
  Star,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  Badge,
  Button,
  Drawer,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
  useMediaQuery,
  BREAKPOINTS,
  Skeleton,
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverTitle,
  IconButton,
  ManaCost,
  RarityBadge,
  ResponsiveMenu,
  ResponsiveMenuContent,
  ResponsiveMenuItem,
  ResponsiveMenuSeparator,
  ResponsiveMenuTrigger,
  Tag,
  Text,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@decksmith/web-ui';
import { EditionIcon } from './EditionIcon';
import { CardCopyBadges } from './CardCopyBadges';
import { cardAura } from './card-aura';
import './card-results-loading.css';
import { ManaMistCanvas } from './ManaMistCanvas';
import type {
  AuraStyle,
  BrowserFilters,
  BrowserView,
  PrototypeCard,
  SmokeStyle,
} from './card-browser.types';
type CardResultsProps = {
  cards: PrototypeCard[];
  savedIds: ReadonlySet<string>;
  toggleSaved: (id: string) => void;
  loading?: boolean;
  view: BrowserView;
  auraStyle: AuraStyle;
  smokeStyle: SmokeStyle;
  onSelect: (card: PrototypeCard) => void;
  sort: BrowserFilters['sort'];
  descending: boolean;
  onSort: (column: BrowserFilters['sort']) => void;
};
const MIST_BLEED = { gallery: 12, compact: 4, list: 0, table: 0 } as const;
const OPEN_STYLE =
  'rounded-interactive outline-none focus-visible:ring-2 focus-visible:ring-border-focus';
function CardOptions({
  card,
  saved,
  onToggle,
  onSelect,
}: {
  card: PrototypeCard;
  saved: boolean;
  onToggle: () => void;
  onSelect: () => void;
}) {
  const { t } = useTranslation('common');
  return (
    <ResponsiveMenu>
      <ResponsiveMenuTrigger
        render={
          <IconButton
            icon={<Ellipsis />}
            aria-label={t('cardBrowser.optionsFor', { name: card.name })}
            size="sm"
            className="min-h-11 min-w-11 shrink-0 md:min-h-8 md:min-w-8"
          />
        }
      />
      <ResponsiveMenuContent
        closeLabel={t('actions.close')}
        title={t('cardBrowser.optionsFor', { name: card.name })}
      >
        <ResponsiveMenuItem onClick={() => requestAnimationFrame(onSelect)}>
          <Eye className="size-4" aria-hidden="true" />
          {t('cardBrowser.viewCard')}
        </ResponsiveMenuItem>
        <ResponsiveMenuSeparator />
        <ResponsiveMenuItem onClick={onToggle}>
          <Star className="size-4" aria-hidden="true" />
          {saved ? t('cardBrowser.unmarkReview') : t('cardBrowser.markReview')}
        </ResponsiveMenuItem>
      </ResponsiveMenuContent>
    </ResponsiveMenu>
  );
}
function CardImage({
  card,
  className,
  loading = false,
}: {
  card: PrototypeCard;
  className: string;
  loading?: boolean;
}) {
  const { t } = useTranslation('common');
  if (loading)
    return (
      <Skeleton
        data-result-image
        data-result-placeholder="image"
        className={`aspect-[488/680] ${className}`}
      />
    );
  return card.imageUrl ? (
    <img
      src={card.imageUrl}
      alt=""
      data-result-image
      data-result-placeholder="image"
      width={488}
      height={680}
      loading="lazy"
      className={`object-contain ${className}`}
    />
  ) : (
    <span
      className={`flex aspect-[488/680] flex-col items-center justify-center gap-3 rounded-surface bg-surface-raised ${className}`}
    >
      <ImageOff className="size-6 text-text-muted" aria-hidden="true" />
      <Text size="xs" tone="muted">
        {t('cardBrowser.noImage')}
      </Text>
    </span>
  );
}
function EditionCode({ card, loading }: { card: PrototypeCard; loading: boolean }) {
  const wide = useMediaQuery(BREAKPOINTS.md);
  const code = card.setCode.toUpperCase();
  if (!wide || !card.setName)
    return (
      <Text data-result-placeholder="text" size="sm" tone="muted">
        <span className="inline-flex items-center gap-1">
          {loading ? (
            <span className="inline-block size-4 shrink-0" />
          ) : (
            <EditionIcon code={code} />
          )}
          {code}
        </span>
      </Text>
    );
  return (
    <Tooltip>
      <TooltipTrigger
        aria-label={`${code} · ${card.setName}`}
        className={`${OPEN_STYLE} inline-flex min-h-6 min-w-6 items-center cursor-help text-xs text-text-muted underline decoration-border underline-offset-4 hover:text-text`}
        data-result-placeholder="text"
      >
        <span className="inline-flex items-center gap-1">
          {loading ? (
            <span className="inline-block size-4 shrink-0" />
          ) : (
            <EditionIcon code={code} />
          )}
          {code}
        </span>
      </TooltipTrigger>
      <TooltipContent role="tooltip">{card.setName}</TooltipContent>
    </Tooltip>
  );
}
function DeckUsage({
  card,
  compact = false,
  prominent = false,
}: {
  card: PrototypeCard;
  compact?: boolean;
  prominent?: boolean;
}) {
  const { t } = useTranslation('common');
  const wide = useMediaQuery(BREAKPOINTS.md);
  const Root = wide ? Popover : Drawer;
  const Trigger = wide ? PopoverTrigger : DrawerTrigger;
  const Content = wide ? PopoverContent : DrawerContent;
  const Title = wide ? PopoverTitle : DrawerTitle;
  if (card.decks.length === 0) return null;
  return (
    <Root {...(wide ? {} : { side: 'bottom' as const })}>
      <Trigger
        aria-label={
          prominent
            ? t('cardBrowser.viewDecks', { count: card.decks.length })
            : t('cardBrowser.deckUsage', { count: card.decks.length })
        }
        render={
          prominent ? (
            <Button
              data-result-placeholder="deck-action"
              size="md"
              variant="secondary"
              startIcon={<Layers />}
              className="min-h-11 px-2"
            />
          ) : (
            <button
              type="button"
              className={`${OPEN_STYLE} flex min-h-11 items-center md:min-h-8 text-text-muted hover:text-accent-text`}
            />
          )
        }
      >
        {prominent ? (
          t('cardBrowser.viewDecks', { count: card.decks.length })
        ) : (
          <Badge data-result-placeholder="badge" size="sm">
            <Layers aria-hidden="true" />
            <span>
              {compact
                ? card.decks.length
                : t('cardBrowser.deckCount', { count: card.decks.length })}
            </span>
          </Badge>
        )}
      </Trigger>
      <Content
        {...(wide
          ? { align: 'start' as const, className: 'max-w-[calc(100vw-2rem)]' }
          : { closeLabel: t('actions.close') })}
      >
        <Title>
          {t('cardBrowser.deckList', {
            name: card.name,
            decks: t('cardBrowser.deckCount', { count: card.decks.length }),
          })}
        </Title>
        <Text as="p" size="xs" tone="muted">
          {t('cardBrowser.deckDemand')}
        </Text>
        <ul className="mt-3 space-y-3">
          {card.decks.map((deck) => (
            <li key={deck.id} className="flex items-start justify-between gap-3">
              <Text size="sm">{deck.name}</Text>
              <Text size="xs" tone="muted" mono>
                ×{deck.quantity}
              </Text>
            </li>
          ))}
        </ul>
      </Content>
    </Root>
  );
}
/** Card results share one mobile presentation and four desktop views. */
export function CardResults({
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
  function enterMist(event: PointerEvent<HTMLLIElement>, card: PrototypeCard) {
    setMist({ target: event.currentTarget, card });
  }
  function focusMist(event: FocusEvent<HTMLLIElement>, card: PrototypeCard) {
    setMist({ target: event.currentTarget, card });
  }
  function leaveMist() {
    setMist(null);
  }
  function blurMist(event: FocusEvent<HTMLLIElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setMist(null);
  }
  const price = (card: PrototypeCard) =>
    card.price === null
      ? t('cardBrowser.unknownPrice')
      : new Intl.NumberFormat(i18n.language, { style: 'currency', currency: 'EUR' }).format(
          Number(card.price)
        );
  if (!wide)
    return (
      <ul
        data-result-view="mobile"
        data-result-loading={loading || undefined}
        inert={loading}
        aria-hidden={loading || undefined}
        className="space-y-4"
      >
        {cards.map((card) => (
          <li
            key={card.oracleId}
            className="relative isolate min-w-0 overflow-hidden rounded-surface bg-surface p-3"
          >
            <span
              aria-hidden="true"
              className={`card-result-decoration absolute inset-0 -z-10 bg-linear-to-br ${cardAura(card.colors, 'panel')}`}
            />
            <div className="flex items-start gap-3">
              <button
                type="button"
                data-card-id={card.oracleId}
                aria-label={t('cardBrowser.openCard', { name: card.name })}
                onClick={() => onSelect(card)}
                className={`${OPEN_STYLE} w-28 shrink-0`}
              >
                <CardImage card={card} loading={loading} className="w-full" />
              </button>
              <div className="min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => onSelect(card)}
                  aria-label={t('cardBrowser.openCardInfo', { name: card.name })}
                  className={`${OPEN_STYLE} block w-full text-left`}
                >
                  <Text
                    data-result-placeholder="title"
                    as="span"
                    size="base"
                    weight="semibold"
                    className="block"
                  >
                    {card.name}
                  </Text>
                </button>
                <Text
                  data-result-placeholder="text"
                  as="p"
                  size="sm"
                  tone="muted"
                  className="mt-1 truncate"
                >
                  {card.typeLine}
                </Text>
                <ManaCost className="card-result-mana mt-2" cost={card.manaCost ?? ''} size="md" />
                <div className="mt-2 flex items-center gap-1.5">
                  <RarityBadge
                    className="card-result-rarity"
                    rarity={card.rarity}
                    size="sm"
                    aria-label={t(`cardBrowser.rarities.${card.rarity}`)}
                  />
                  <EditionCode card={card} loading={loading} />
                </div>
                {card.owned > 0 || card.proxies > 0 ? (
                  <div className="mt-2">
                    <CardCopyBadges card={card} />
                  </div>
                ) : null}
                {savedIds.has(card.oracleId) ? (
                  <Tag size="sm" tone="accent" className="mt-2">
                    <Star className="size-3" aria-hidden="true" />
                    {t('cardBrowser.reviewLater')}
                  </Tag>
                ) : null}
              </div>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <Text data-result-placeholder="text" size="sm" mono>
                {price(card)}
              </Text>
              <div className="ml-auto flex items-center gap-1">
                <DeckUsage card={card} prominent />
                <CardOptions
                  card={card}
                  saved={savedIds.has(card.oracleId)}
                  onToggle={() => toggleSaved(card.oracleId)}
                  onSelect={() => onSelect(card)}
                />
              </div>
            </div>
          </li>
        ))}
      </ul>
    );

  if (view === 'table')
    return (
      <div
        data-result-loading={loading || undefined}
        inert={loading}
        aria-hidden={loading || undefined}
        className="relative isolate overflow-x-auto rounded-surface border border-border-subtle"
      >
        <table className="w-full min-w-[52rem] border-collapse text-left [&_td]:px-2 [&_th]:px-2">
          <caption className="sr-only">{t('cardBrowser.results')}</caption>
          <thead className="bg-surface">
            <tr>
              {(['name', 'mana', 'type', 'set', 'owned', 'proxies', 'decks', 'price'] as const).map(
                (column) => (
                  <th
                    key={column}
                    scope="col"
                    aria-sort={
                      sort === column || (sort === 'cmc' && column === 'mana')
                        ? descending
                          ? 'descending'
                          : 'ascending'
                        : 'none'
                    }
                    className="py-1"
                  >
                    <button
                      type="button"
                      onClick={() => onSort(column === 'mana' ? 'cmc' : column)}
                      className={`${OPEN_STYLE} flex min-h-11 items-center md:min-h-8 gap-1 text-text-muted hover:text-text`}
                    >
                      <Text size="xs" weight="medium">
                        {t(`cardBrowser.columns.${column}`)}
                      </Text>
                      {sort === column || (sort === 'cmc' && column === 'mana') ? (
                        descending ? (
                          <ArrowDown className="size-3" aria-hidden="true" />
                        ) : (
                          <ArrowUp className="size-3" aria-hidden="true" />
                        )
                      ) : (
                        <ArrowUpDown className="size-3" aria-hidden="true" />
                      )}
                    </button>
                  </th>
                )
              )}
              <th scope="col">
                <span className="sr-only">{t('cardBrowser.options')}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {cards.map((card) => (
              <tr
                key={card.oracleId}
                className={`group/result border-t border-border-subtle bg-surface hover:bg-surface-hover`}
              >
                <th scope="row" className="relative isolate overflow-hidden py-2">
                  {loading ? null : (
                    <span
                      aria-hidden="true"
                      className={`absolute inset-0 -z-10 card-mana-base bg-linear-to-r opacity-25 [.dark_&]:opacity-80 ${cardAura(card.colors, 'ribbon')}`}
                    />
                  )}
                  <button
                    type="button"
                    data-card-id={card.oracleId}
                    className={`${OPEN_STYLE} min-h-11 text-left md:min-h-8 hover:text-accent-text`}
                    onClick={() => onSelect(card)}
                  >
                    <Text data-result-placeholder="title" size="sm" weight="medium">
                      {card.name}
                    </Text>
                  </button>
                  {savedIds.has(card.oracleId) ? (
                    <Tag size="sm" tone="accent" className="card-review-stamp my-1">
                      <Star className="size-3" aria-hidden="true" />
                      {t('cardBrowser.reviewLater')}
                    </Tag>
                  ) : null}
                </th>
                <td className="py-2">
                  <ManaCost className="card-result-mana" cost={card.manaCost ?? ''} size="sm" />
                </td>
                <td className="py-2">
                  <Text data-result-placeholder="text" size="xs" tone="muted">
                    {card.typeLine}
                  </Text>
                </td>
                <td className="py-2">
                  <EditionCode card={card} loading={loading} />
                </td>
                <td className="py-2">
                  {card.owned ? (
                    <Badge data-result-placeholder="badge" size="sm" tone="success">
                      {card.owned}
                    </Badge>
                  ) : null}
                </td>
                <td className="py-2">
                  {card.proxies ? (
                    <Badge data-result-placeholder="badge" size="sm" tone="accent">
                      {card.proxies}
                    </Badge>
                  ) : null}
                </td>
                <td className="py-2">
                  <DeckUsage card={card} />
                </td>
                <td className="whitespace-nowrap py-2">
                  <Text data-result-placeholder="text" size="sm" mono>
                    {price(card)}
                  </Text>
                </td>
                <td className="w-14">
                  <CardOptions
                    card={card}
                    saved={savedIds.has(card.oracleId)}
                    onToggle={() => toggleSaved(card.oracleId)}
                    onSelect={() => onSelect(card)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );

  if (view === 'list')
    return (
      <ul
        data-result-loading={loading || undefined}
        inert={loading}
        aria-hidden={loading || undefined}
        data-result-view="list"
        className="space-y-3"
      >
        {cards.map((card) => (
          <li
            key={card.oracleId}
            className="relative isolate grid bg-surface grid-cols-[minmax(0,1fr)_4.75rem_2rem] items-center gap-x-2 gap-y-1 rounded-surface border border-border-subtle px-3 py-2 transition-colors duration-fast hover:border-border @min-[40rem]/browser:grid-cols-[minmax(0,1fr)_3rem_5.5rem_10rem_5.5rem_5rem_2rem]"
          >
            <span
              aria-hidden="true"
              className={`card-result-decoration absolute inset-0 -z-10 rounded-surface bg-linear-to-r ${panel ? 'opacity-65' : 'w-2/3 opacity-30'} ${cardAura(card.colors, auraStyle)}`}
            />
            <button
              type="button"
              data-card-id={card.oracleId}
              aria-label={t('cardBrowser.openCard', { name: card.name })}
              onClick={() => onSelect(card)}
              className={`${OPEN_STYLE} col-start-1 row-start-1 flex min-w-0 items-center gap-3 text-left hover:text-accent-text`}
            >
              <CardImage card={card} loading={loading} className="w-9 shrink-0" />
              <span className="min-w-0">
                <Text
                  data-result-placeholder="title"
                  as="span"
                  size="sm"
                  weight="medium"
                  className="block truncate"
                >
                  {card.name}
                </Text>
                <Text
                  data-result-placeholder="text"
                  as="span"
                  size="xs"
                  tone="muted"
                  className="block truncate"
                >
                  {card.typeLine}
                </Text>
                {savedIds.has(card.oracleId) ? (
                  <Tag size="sm" tone="accent">
                    <Star className="size-3" aria-hidden="true" />
                    {t('cardBrowser.reviewLater')}
                  </Tag>
                ) : null}
              </span>
            </button>
            <div className="col-span-3 row-start-2 flex flex-wrap items-center gap-3 pl-12 @min-[40rem]/browser:contents">
              <span>
                <EditionCode card={card} loading={loading} />
              </span>
              <span>
                <ManaCost className="card-result-mana" cost={card.manaCost ?? ''} size="sm" />
              </span>
              <CardCopyBadges card={card} />
              <span>
                <DeckUsage card={card} />
              </span>
            </div>
            <Text
              data-result-placeholder="text"
              size="sm"
              mono
              className="col-start-2 row-start-1 text-right @min-[40rem]/browser:col-start-6"
            >
              {price(card)}
            </Text>
            <div className="col-start-3 row-start-1 @min-[40rem]/browser:col-start-7">
              <CardOptions
                card={card}
                saved={savedIds.has(card.oracleId)}
                onToggle={() => toggleSaved(card.oracleId)}
                onSelect={() => onSelect(card)}
              />
            </div>
          </li>
        ))}
      </ul>
    );

  return (
    <div
      data-result-loading={loading || undefined}
      inert={loading}
      aria-hidden={loading || undefined}
      className="relative isolate"
    >
      {smoke ? (
        <ManaMistCanvas
          target={mist?.target ?? null}
          colors={mist?.card.colors ?? []}
          smokeStyle={smokeStyle}
        />
      ) : null}
      <ul
        data-result-view={view}
        className={
          compact
            ? 'grid grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] gap-x-5 gap-y-8'
            : 'grid auto-rows-fr grid-cols-[repeat(auto-fill,minmax(12rem,1fr))] gap-x-8 gap-y-12 lg:gap-x-12 lg:gap-y-16'
        }
      >
        {cards.map((card) => (
          <li
            key={card.oracleId}
            data-mist-bleed={MIST_BLEED[view]}
            onPointerEnter={smoke ? (event) => enterMist(event, card) : undefined}
            onPointerLeave={smoke ? leaveMist : undefined}
            onFocus={smoke ? (event) => focusMist(event, card) : undefined}
            onBlur={smoke ? blurMist : undefined}
            className={`group/result relative isolate flex min-w-0 flex-col ${panel ? `rounded-surface bg-surface ${compact ? 'px-2 pt-2' : 'px-4 pt-4 pb-3'}` : ''}`}
          >
            {panel ? (
              <span
                aria-hidden="true"
                className={`card-result-decoration absolute inset-0 -z-10 rounded-surface bg-linear-to-br ${cardAura(card.colors, 'panel')}`}
              />
            ) : null}
            <button
              type="button"
              data-card-id={card.oracleId}
              aria-label={t('cardBrowser.openCard', { name: card.name })}
              aria-description={card.setName ?? card.setCode.toUpperCase()}
              onClick={() => onSelect(card)}
              className={`${OPEN_STYLE} group block w-full text-left`}
            >
              <span
                className={
                  panel
                    ? compact
                      ? 'block pb-3'
                      : 'block pb-4'
                    : `relative isolate block overflow-hidden ${compact ? 'px-1 pt-3 pb-3' : 'px-4 pt-7 pb-4'}`
                }
              >
                {panel ? null : (
                  <span
                    aria-hidden="true"
                    className={`absolute inset-0 -z-10 rounded-surface bg-linear-to-br ${cardAura(card.colors, auraStyle)} ${auraStyle === 'ribbon' ? 'card-mana-base card-mana-ribbon' : ''}`}
                  />
                )}
                <CardImage
                  card={card}
                  loading={loading}
                  className="card-mtg-image w-full rounded-surface shadow-card-rest"
                />
              </span>
              <span className="block">
                <Text
                  data-result-placeholder="title"
                  as="span"
                  size="sm"
                  weight="medium"
                  className="min-w-0 group-hover:text-accent-text"
                >
                  {card.name}
                </Text>
              </span>
            </button>
            <div className="mt-2 grid gap-2">
              {compact ? null : (
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5">
                    <RarityBadge
                      className="card-result-rarity"
                      rarity={card.rarity}
                      size="sm"
                      aria-label={t(`cardBrowser.rarities.${card.rarity}`)}
                    />
                    <EditionCode card={card} loading={loading} />
                  </span>
                  <Text data-result-placeholder="text" size="xs" mono className="shrink-0">
                    {price(card)}
                  </Text>
                </div>
              )}
              {card.owned || card.proxies ? <CardCopyBadges card={card} compact={compact} /> : null}
              {savedIds.has(card.oracleId) ? (
                <Tag tone="accent" size="sm" className="card-review-stamp mt-2">
                  <Star className="size-3" aria-hidden="true" />
                  {t('cardBrowser.reviewLater')}
                </Tag>
              ) : null}
            </div>
            <div className="mt-auto flex items-center justify-between gap-1 pt-2 [&>button:last-child]:ml-auto">
              <DeckUsage card={card} compact={compact} />
              <CardOptions
                card={card}
                saved={savedIds.has(card.oracleId)}
                onToggle={() => toggleSaved(card.oracleId)}
                onSelect={() => onSelect(card)}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
