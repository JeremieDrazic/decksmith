import type { CardSearchResult } from '@decksmith/schema/card/card';
import { Text } from '@decksmith/web-ui';

import { cardAura } from './card-aura';
import { CARD_AURA_CLASS } from './card-aura-class';
import { CARD_PANEL_CLASS } from './card-panel-class';
import { CardImage } from './CardImage';
import { CardPrintMeta } from './CardPrintMeta';

/**
 * One cell of the gallery grid, mirroring the reviewed reference's panel-style card:
 * a surface panel with a decorative mana-colour gradient behind it, the print image,
 * the card name, and a row with the displayed print's rarity, edition (set code, with
 * the full set name on hover) and EUR price.
 *
 * Non-interactive in this slice — card detail and edition navigation, collection
 * ownership badges, deck usage and the per-card options menu arrive in later slices,
 * so the panel is a static presentation for now. Unknown price renders as an
 * accessible dash rather than a fabricated value.
 *
 * @param result - A single card search result, including its displayed print.
 * @param priority - Forwarded to {@link CardImage}: load this tile's image eagerly at high
 *   priority (set it for the first tile, the likely LCP element).
 */
export function CardTile({ result, priority }: { result: CardSearchResult; priority?: boolean }) {
  const { print } = result;

  return (
    <li className={`${CARD_PANEL_CLASS} group/tile flex flex-col px-4 pt-4 pb-3`}>
      <span aria-hidden="true" className={`${CARD_AURA_CLASS} ${cardAura(result.colors)}`} />
      <span className="block pb-4">
        <CardImage
          imageUrl={result.imageUrl}
          priority={priority}
          className="rounded-surface shadow-card-rest"
        />
      </span>
      <Text as="p" size="sm" weight="medium" className="min-w-0">
        {result.name}
      </Text>

      {print === null ? null : <CardPrintMeta print={print} priceSize="xs" className="mt-2" />}
    </li>
  );
}
