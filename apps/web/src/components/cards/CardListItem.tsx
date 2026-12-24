import type { CardSearchResult } from '@decksmith/schema/card/card';
import { ManaCost, Text } from '@decksmith/web-ui';

import { cardAura } from './card-aura';
import { CARD_AURA_CLASS } from './card-aura-class';
import { CARD_PANEL_CLASS } from './card-panel-class';
import { CardImage } from './CardImage';
import { CardPrintMeta } from './CardPrintMeta';

/**
 * One result in the mobile list layout, mirroring the reviewed reference's
 * `MobileCardResults` row: a surface panel with a mana-colour gradient, the print
 * thumbnail on the left and, on the right, the card name, type line, mana cost, and
 * the displayed print's rarity / edition / EUR price.
 *
 * Non-interactive in this slice, like {@link CardTile} — card detail, collection
 * ownership, deck usage and the per-card options menu arrive in later slices.
 *
 * @param result - A single card search result, including its displayed print.
 * @param priority - Forwarded to {@link CardImage}: load this row's thumbnail eagerly at
 *   high priority (set it for the first row, the likely LCP element).
 */
export function CardListItem({
  result,
  priority,
}: {
  result: CardSearchResult;
  priority?: boolean;
}) {
  const { print } = result;

  return (
    <li className={`${CARD_PANEL_CLASS} p-3`}>
      <span aria-hidden="true" className={`${CARD_AURA_CLASS} ${cardAura(result.colors)}`} />
      <div className="flex items-start gap-3">
        <span className="w-24 shrink-0">
          <CardImage
            imageUrl={result.imageUrl}
            priority={priority}
            className="rounded-surface shadow-card-rest"
          />
        </span>
        <div className="min-w-0 flex-1">
          <Text as="p" size="base" weight="semibold" className="min-w-0 break-words">
            {result.name}
          </Text>
          {result.typeLine === null ? null : (
            <Text as="p" size="sm" tone="muted" className="mt-1 truncate">
              {result.typeLine}
            </Text>
          )}
          <ManaCost className="mt-2" cost={result.manaCost ?? ''} size="md" />
          {print === null ? null : <CardPrintMeta print={print} priceSize="sm" className="mt-2" />}
        </div>
      </div>
    </li>
  );
}
