import { Star } from 'lucide-react';
import { ManaCost, Tag, Text } from '@decksmith/web-ui';
import { CardCopyBadges } from './CardCopyBadges';
import { cardAura } from './card-aura';
import type { ResultBindings } from './use-card-results-model/use-card-results-model';
import { OPEN_STYLE } from './open-style';
import { CardOptions } from './CardOptions';
import { CardImage } from './CardImage';
import { EditionCode } from './EditionCode';
import { DeckUsage } from './DeckUsage';

/** Renders spaced compact rows with aligned metadata and a trailing action. */
export function ListCardResults({ model }: { model: ResultBindings }) {
  const { cards, savedIds, toggleSaved, auraStyle, onSelect, loading, t, panel, price } = model;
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
}
