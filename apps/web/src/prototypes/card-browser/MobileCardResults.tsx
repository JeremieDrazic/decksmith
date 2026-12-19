import { Star } from 'lucide-react';
import { ManaCost, RarityBadge, Tag, Text } from '@decksmith/web-ui';
import { CardCopyBadges } from './CardCopyBadges';
import { cardAura } from './card-aura';
import type { ResultBindings } from './use-card-results-model/use-card-results-model';
import { OPEN_STYLE } from './open-style';
import { CardOptions } from './CardOptions';
import { CardImage } from './CardImage';
import { EditionCode } from './EditionCode';
import { DeckUsage } from './DeckUsage';

/** Keeps card identity, ownership and deck access in the single mobile presentation. */
export function MobileCardResults({ model }: { model: ResultBindings }) {
  const { cards, savedIds, toggleSaved, onSelect, loading, t, price } = model;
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
}
