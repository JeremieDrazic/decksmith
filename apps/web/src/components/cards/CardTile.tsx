import { ImageOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { CardSearchResult } from '@decksmith/schema/card/card';
import { RarityBadge, Text } from '@decksmith/web-ui';

/**
 * Decorative mana tint behind the card image. Never used for text, controls or
 * collection status — only a soft colour cue (DESIGN: `mtg-*` are not semantic
 * tokens). Multicolour and colourless fall back to the `multi`/`colorless` tints.
 */
const DEFAULT_AURA = 'from-mtg-colorless/15';

const COLOR_AURA: Record<string, string> = {
  W: 'from-mtg-white/15',
  U: 'from-mtg-blue/15',
  B: 'from-mtg-black/25',
  R: 'from-mtg-red/15',
  G: 'from-mtg-green/15',
  C: DEFAULT_AURA,
};

function auraClass(colors: readonly string[]): string {
  if (colors.length > 2) {
    return 'from-mtg-multi/20 to-transparent';
  }
  const first = COLOR_AURA[colors[0] ?? 'C'] ?? DEFAULT_AURA;
  return `${first} to-transparent`;
}

/**
 * One card in the browse grid: its displayed-print image, name, and the displayed
 * print's rarity, edition and EUR price (the projection from `searchCards`).
 *
 * Non-interactive in this slice — card detail and edition navigation arrive in a
 * later slice, so the tile has nothing to open yet. Unknown price renders as an
 * accessible "price unknown" dash rather than a fabricated value.
 *
 * @param result - A single card search result, including its displayed print.
 */
export function CardTile({ result }: { result: CardSearchResult }) {
  const { t } = useTranslation('common');
  const { print } = result;

  return (
    <li className="group/tile relative isolate flex min-w-0 flex-col">
      <div className="relative isolate overflow-hidden rounded-surface">
        <span
          aria-hidden="true"
          className={`absolute inset-0 -z-10 bg-linear-to-br ${auraClass(result.colors)}`}
        />
        {result.imageUrl === null ? (
          <span className="flex aspect-[488/680] flex-col items-center justify-center gap-2 rounded-surface bg-surface-raised">
            <ImageOff className="size-6 text-text-muted" aria-hidden="true" />
            <Text size="xs" tone="muted">
              {t('cardBrowser.noImage')}
            </Text>
          </span>
        ) : (
          <img
            src={result.imageUrl}
            alt=""
            width={488}
            height={680}
            loading="lazy"
            className="aspect-[488/680] w-full rounded-surface object-contain shadow-card"
          />
        )}
      </div>

      <Text as="p" size="sm" weight="medium" className="mt-2 min-w-0 truncate">
        {result.name}
      </Text>

      {print === null ? null : (
        <div className="mt-1 flex items-center justify-between gap-2">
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
            </Text>
          </span>
          {print.eur === null ? (
            <Text as="span" size="xs" tone="muted" aria-label={t('cardBrowser.unknownPrice')}>
              —
            </Text>
          ) : (
            <Text as="span" size="xs" mono className="shrink-0">
              {`€${print.eur}`}
            </Text>
          )}
        </div>
      )}
    </li>
  );
}
