import { useTranslation } from 'react-i18next';

import type { CardSearchResult } from '@decksmith/schema/card/card';
import { RarityBadge, Text } from '@decksmith/web-ui';

import { cardAura } from './card-aura';
import { CardImage } from './CardImage';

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
 */
export function CardTile({ result }: { result: CardSearchResult }) {
  const { t } = useTranslation('common');
  const { print } = result;

  return (
    <li className="group/tile relative isolate flex min-w-0 flex-col rounded-surface bg-surface px-4 pt-4 pb-3">
      <span
        aria-hidden="true"
        className={`absolute inset-0 -z-10 rounded-surface bg-linear-to-br ${cardAura(result.colors)}`}
      />
      <span className="block pb-4">
        <CardImage imageUrl={result.imageUrl} className="rounded-surface shadow-card-rest" />
      </span>
      <Text as="p" size="sm" weight="medium" className="min-w-0">
        {result.name}
      </Text>

      {print === null ? null : (
        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="inline-flex min-w-0 items-center gap-1.5">
            <RarityBadge
              rarity={print.rarity}
              size="sm"
              aria-label={t(`cardBrowser.rarities.${print.rarity}`)}
            />
            <Text
              as="span"
              size="xs"
              tone="muted"
              className="truncate"
              title={print.setName ?? undefined}
            >
              {print.setCode.toUpperCase()}
              {print.setName === null ? null : <span className="sr-only"> ({print.setName})</span>}
            </Text>
          </span>
          {print.eur === null ? (
            <Text as="span" size="xs" tone="muted">
              <span aria-hidden="true">—</span>
              <span className="sr-only">{t('cardBrowser.unknownPrice')}</span>
            </Text>
          ) : (
            <Text as="span" size="xs" mono className="shrink-0">
              <span className="sr-only">{t('cardBrowser.priceLabel')} </span>€{print.eur}
            </Text>
          )}
        </div>
      )}
    </li>
  );
}
