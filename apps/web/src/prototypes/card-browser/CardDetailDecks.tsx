import { Layers } from 'lucide-react';
import { Heading, Text } from '@decksmith/web-ui';
import { cardAura } from './card-aura';
import type { FolioBindings } from './use-folio-model/use-folio-model';

/** Shows the actual copies present in each deck separately from owned inventory. */
export function CardDetailDecks({ model }: { model: FolioBindings }) {
  const { t, card, loading } = model;
  return (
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
  );
}
