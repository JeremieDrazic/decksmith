import { useTranslation } from 'react-i18next';

import type { CardSearchPrint } from '@decksmith/schema/card/card';
import { RarityBadge, Text } from '@decksmith/web-ui';

import { formatEur } from './format-eur';

/**
 * The displayed print's metadata row shared by {@link CardTile} and {@link CardListItem}:
 * the rarity badge, the edition (set code, with the full set name on hover and for screen
 * readers) and the EUR price. An unknown price renders as an accessible dash, never a
 * fabricated amount. The price is formatted with the active locale ({@link formatEur}).
 *
 * @param print - The displayed printing's projection.
 * @param priceSize - Text size for the price (and its unknown-price fallback) — `xs` in the
 *   dense gallery tile, `sm` in the roomier mobile list row.
 * @param className - Spacing/layout from the parent (e.g. the top margin): the row owns no
 *   outer margin itself, so it can be reused wherever sibling spacing differs.
 */
export function CardPrintMeta({
  print,
  priceSize,
  className,
}: {
  print: CardSearchPrint;
  priceSize: 'xs' | 'sm';
  className?: string;
}) {
  const { t, i18n } = useTranslation('common');
  const price = formatEur(print.eur, i18n.language);

  return (
    <div
      className={`flex items-center justify-between gap-2${className === undefined ? '' : ` ${className}`}`}
    >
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
      {price === null ? (
        <Text as="span" size={priceSize} tone="muted">
          <span aria-hidden="true">—</span>
          <span className="sr-only">{t('cardBrowser.unknownPrice')}</span>
        </Text>
      ) : (
        <Text as="span" size={priceSize} mono className="shrink-0">
          <span className="sr-only">{t('cardBrowser.priceLabel')} </span>
          <span>{price}</span>
        </Text>
      )}
    </div>
  );
}
