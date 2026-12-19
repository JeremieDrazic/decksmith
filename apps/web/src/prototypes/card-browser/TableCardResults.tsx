import { ArrowDown, ArrowUp, ArrowUpDown, Star } from 'lucide-react';
import { Badge, ManaCost, Tag, Text } from '@decksmith/web-ui';
import { cardAura } from './card-aura';
import type { ResultBindings } from './use-card-results-model/use-card-results-model';
import { OPEN_STYLE } from './open-style';
import { CardOptions } from './CardOptions';
import { EditionCode } from './EditionCode';
import { DeckUsage } from './DeckUsage';

/** Composes sortable column headers and compact printing, inventory and deck cells. */
export function TableCardResults({ model }: { model: ResultBindings }) {
  const { cards, savedIds, toggleSaved, onSelect, loading, sort, descending, onSort, t, price } =
    model;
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
}
