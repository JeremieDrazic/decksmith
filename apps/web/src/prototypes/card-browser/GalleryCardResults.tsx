import { Star } from 'lucide-react';
import { RarityBadge, Tag, Text } from '@decksmith/web-ui';
import { CardCopyBadges } from './CardCopyBadges';
import { cardAura } from './card-aura';
import { ManaMistCanvas } from './ManaMistCanvas';
import type { ResultBindings } from './use-card-results-model/use-card-results-model';
import { OPEN_STYLE } from './open-style';
import { CardOptions } from './CardOptions';
import { CardImage } from './CardImage';
import { EditionCode } from './EditionCode';
import { DeckUsage } from './DeckUsage';
const MIST_BLEED = { gallery: 12, compact: 4, list: 0, table: 0 } as const;

/** Shares gallery geometry across standard, compact and optional atmosphere variants. */
export function GalleryCardResults({ model }: { model: ResultBindings }) {
  const {
    cards,
    savedIds,
    toggleSaved,
    view,
    auraStyle,
    smokeStyle,
    onSelect,
    loading,
    t,
    compact,
    panel,
    smoke,
    mist,
    enterMist,
    focusMist,
    leaveMist,
    blurMist,
    price,
  } = model;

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
