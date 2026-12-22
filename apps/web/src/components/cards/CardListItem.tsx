import { useTranslation } from 'react-i18next';

import type { CardSearchResult } from '@decksmith/schema/card/card';
import { ManaCost, RarityBadge, Text } from '@decksmith/web-ui';

import { cardAura } from './card-aura';
import { CardImage } from './CardImage';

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
 */
export function CardListItem({ result }: { result: CardSearchResult }) {
  const { t } = useTranslation('common');
  const { print } = result;

  return (
    <li className="relative isolate min-w-0 overflow-hidden rounded-surface bg-surface p-3">
      <span
        aria-hidden="true"
        className={`absolute inset-0 -z-10 bg-linear-to-br ${cardAura(result.colors)}`}
      />
      <div className="flex items-start gap-3">
        <span className="w-24 shrink-0">
          <CardImage imageUrl={result.imageUrl} className="rounded-surface shadow-card-rest" />
        </span>
        <div className="min-w-0 flex-1">
          <Text as="p" size="base" weight="semibold" className="min-w-0">
            {result.name}
          </Text>
          {result.typeLine === null ? null : (
            <Text as="p" size="sm" tone="muted" className="mt-1 truncate">
              {result.typeLine}
            </Text>
          )}
          <ManaCost className="mt-2" cost={result.manaCost ?? ''} size="md" />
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
                  {print.setName === null ? null : (
                    <span className="sr-only"> ({print.setName})</span>
                  )}
                </Text>
              </span>
              {print.eur === null ? (
                <Text as="span" size="xs" tone="muted">
                  <span aria-hidden="true">—</span>
                  <span className="sr-only">{t('cardBrowser.unknownPrice')}</span>
                </Text>
              ) : (
                <Text as="span" size="sm" mono className="shrink-0">
                  <span className="sr-only">{t('cardBrowser.priceLabel')} </span>€{print.eur}
                </Text>
              )}
            </div>
          )}
        </div>
      </div>
    </li>
  );
}
