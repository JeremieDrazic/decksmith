import type { TFunction } from 'i18next';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';

import type { Color } from '@decksmith/schema/primitives/enums';
import { Button, ManaSymbol, Tag } from '@decksmith/web-ui';

import type { CardFilters } from './card-filters.types';

/** Per-colour chip tints, matching the reviewed reference's mana chips. */
const MANA_CHIP: Record<Color, string> = {
  W: 'border-mtg-white/25 bg-mtg-white/15 text-text',
  U: 'border-mtg-blue/25 bg-mtg-blue/15 text-text',
  B: 'border-mtg-black-fg/25 bg-mtg-black/40 text-text',
  R: 'border-mtg-red/25 bg-mtg-red/15 text-text',
  G: 'border-mtg-green/25 bg-mtg-green/15 text-text',
  C: 'border-mtg-colorless/25 bg-mtg-colorless/15 text-text',
};

const CHIP_CLASS =
  'h-7 gap-1.5 pl-2 [&_button]:grid [&_button]:size-6 [&_button]:place-items-center';

/**
 * The comparison operator and value an inclusive `cmcMin`/`cmcMax` pair shows on its chip, or
 * `null` when no mana-value filter is set. Returns the operator *key* so the label uses the
 * same words as the filter control (`manaOperators.*`) — spoken clearly by assistive tech,
 * unlike the `≥`/`≤` glyphs (WCAG 1.3.1 / 3.2.4). A hand-edited `min < max` range (which the
 * UI cannot produce) reads as the exact-value shape of its lower bound.
 */
function manaChip(
  cmcMin: number | undefined,
  cmcMax: number | undefined
): { operator: 'eq' | 'gte' | 'lte'; value: number } | null {
  const value = cmcMin ?? cmcMax;
  if (value === undefined) {
    return null;
  }
  if (cmcMin !== undefined && cmcMax !== undefined) {
    return { operator: 'eq', value };
  }
  if (cmcMin !== undefined) {
    return { operator: 'gte', value };
  }
  return { operator: 'lte', value };
}

/**
 * The combined chip label for a free-text term filter (card type / oracle text): the
 * criterion name and its terms, each shown through the same `keywordLabels` translation
 * as the field's tags (a raw term falls back to itself). `null` when no term is set.
 */
function keywordTermsLabel(
  t: TFunction,
  criterionKey: 'cardType' | 'oracle',
  terms: string[]
): string | null {
  if (terms.length === 0) {
    return null;
  }
  const names = terms.map((term) =>
    t(`cardBrowser.keywordLabels.${term}` as 'cardBrowser.keywordLabels.Flying', {
      defaultValue: term,
    })
  );
  return `${t(`cardBrowser.criteria.${criterionKey}`)} · ${names.join(', ')}`;
}

/**
 * Removable chips for the active colour and rarity filters, mirroring the reference
 * (`BrowserActiveFilters`). Renders nothing when no filter is active.
 *
 * @param filters - The active filter state (colours, rarity, …).
 * @param onFiltersChange - Called with the next filter state; a chip removal clears its dimension.
 * @param onReset - Clears every filter.
 */
export function ActiveFilterChips({
  filters,
  onFiltersChange,
  onReset,
}: {
  filters: CardFilters;
  onFiltersChange: (filters: CardFilters) => void;
  onReset: () => void;
}) {
  const { t } = useTranslation('common');
  const { colors, identity, rarity } = filters;
  // Colour identity is one chip ("Color identity · White, Blue"), not per-colour pips —
  // keeping it visually distinct from the `colors` mana chips above.
  const identityLabel =
    identity.length === 0
      ? null
      : `${t('cardBrowser.criteria.identity')} · ${identity
          .map((color) => t(`cardBrowser.colors.${color}`))
          .join(', ')}`;
  // Card type and oracle text are each one chip listing their terms (free text, ANDed),
  // like identity — not one chip per term. See keywordTermsLabel for the translation.
  const cardTypeLabel = keywordTermsLabel(t, 'cardType', filters.cardType ?? []);
  const oracleLabel = keywordTermsLabel(t, 'oracle', filters.oracle ?? []);
  const mana = manaChip(filters.cmcMin, filters.cmcMax);
  const manaLabel =
    mana === null
      ? null
      : t('cardBrowser.manaComparison', {
          operator: t(`cardBrowser.manaOperators.${mana.operator}`).toLowerCase(),
          value: mana.value,
        });
  const formatLabel =
    filters.format === undefined ? null : t(`cardBrowser.formats.${filters.format}`);
  // The set chip shows the uppercased code (e.g. "FDN"); the full name lives in the
  // picker. Derived from filters.set alone, so the chip stays presentational — no set
  // list to resolve here.
  const setLabel = filters.set === undefined ? null : filters.set.toUpperCase();
  // Finish is a known set of values with their own labels, so the chip reads "Foil", not a
  // code; an unknown value from a hand-edited URL falls back to the raw string.
  const finishLabel =
    filters.finish === undefined
      ? null
      : t(`cardBrowser.finishes.${filters.finish}` as 'cardBrowser.finishes.foil', {
          defaultValue: filters.finish,
        });
  // When a chip's dismiss button unmounts, move focus to the group rather than letting
  // it fall to the document body (WCAG 2.4.3). Focusing before the removal keeps the
  // group focused while the remaining chips re-render.
  const groupRef = useRef<HTMLDivElement>(null);
  const focusGroup = (): void => groupRef.current?.focus();

  if (
    colors.length === 0 &&
    identityLabel === null &&
    cardTypeLabel === null &&
    oracleLabel === null &&
    rarity === '' &&
    manaLabel === null &&
    formatLabel === null &&
    setLabel === null &&
    finishLabel === null
  ) {
    return null;
  }

  return (
    <div
      ref={groupRef}
      tabIndex={-1}
      role="group"
      aria-label={t('cardBrowser.activeFilters', {
        count:
          colors.length +
          (identityLabel ? 1 : 0) +
          (cardTypeLabel ? 1 : 0) +
          (oracleLabel ? 1 : 0) +
          (rarity ? 1 : 0) +
          (manaLabel ? 1 : 0) +
          (formatLabel ? 1 : 0) +
          (setLabel ? 1 : 0) +
          (finishLabel ? 1 : 0),
      })}
      className="mt-2 flex w-full flex-wrap items-center gap-2 border-t border-border-subtle pt-2 outline-none"
    >
      {colors.map((color) => (
        <Tag
          key={color}
          tone="default"
          onDismiss={() => {
            focusGroup();
            onFiltersChange({ ...filters, colors: colors.filter((value) => value !== color) });
          }}
          dismissLabel={t('cardBrowser.removeFilter', { filter: t(`cardBrowser.colors.${color}`) })}
          className={`${CHIP_CLASS} ${MANA_CHIP[color]}`}
        >
          <span aria-hidden="true" className="flex items-center">
            <ManaSymbol symbol={color} size="sm" />
          </span>
          {t(`cardBrowser.colors.${color}`)}
        </Tag>
      ))}
      {identityLabel === null ? null : (
        <Tag
          tone="accent"
          onDismiss={() => {
            focusGroup();
            onFiltersChange({ ...filters, identity: [] });
          }}
          dismissLabel={t('cardBrowser.removeFilter', { filter: identityLabel })}
          className={CHIP_CLASS}
        >
          {identityLabel}
        </Tag>
      )}
      {cardTypeLabel === null ? null : (
        <Tag
          tone="accent"
          onDismiss={() => {
            focusGroup();
            onFiltersChange({ ...filters, cardType: [] });
          }}
          dismissLabel={t('cardBrowser.removeFilter', { filter: cardTypeLabel })}
          className={CHIP_CLASS}
        >
          {cardTypeLabel}
        </Tag>
      )}
      {oracleLabel === null ? null : (
        <Tag
          tone="accent"
          onDismiss={() => {
            focusGroup();
            onFiltersChange({ ...filters, oracle: [] });
          }}
          dismissLabel={t('cardBrowser.removeFilter', { filter: oracleLabel })}
          className={CHIP_CLASS}
        >
          {oracleLabel}
        </Tag>
      )}
      {rarity === '' ? null : (
        <Tag
          tone="accent"
          onDismiss={() => {
            focusGroup();
            onFiltersChange({ ...filters, rarity: '' });
          }}
          dismissLabel={t('cardBrowser.removeFilter', {
            filter: t(`cardBrowser.rarities.${rarity}`),
          })}
          className={CHIP_CLASS}
        >
          {t(`cardBrowser.rarities.${rarity}`)}
        </Tag>
      )}
      {manaLabel === null ? null : (
        <Tag
          tone="accent"
          onDismiss={() => {
            focusGroup();
            onFiltersChange({ ...filters, cmcMin: undefined, cmcMax: undefined });
          }}
          dismissLabel={t('cardBrowser.removeFilter', { filter: manaLabel })}
          className={CHIP_CLASS}
        >
          {manaLabel}
        </Tag>
      )}
      {formatLabel === null ? null : (
        <Tag
          tone="accent"
          onDismiss={() => {
            focusGroup();
            onFiltersChange({ ...filters, format: undefined });
          }}
          dismissLabel={t('cardBrowser.removeFilter', { filter: formatLabel })}
          className={CHIP_CLASS}
        >
          {formatLabel}
        </Tag>
      )}
      {setLabel === null ? null : (
        <Tag
          tone="accent"
          onDismiss={() => {
            focusGroup();
            onFiltersChange({ ...filters, set: undefined });
          }}
          dismissLabel={t('cardBrowser.removeFilter', { filter: setLabel })}
          className={CHIP_CLASS}
        >
          {setLabel}
        </Tag>
      )}
      {finishLabel === null ? null : (
        <Tag
          tone="accent"
          onDismiss={() => {
            focusGroup();
            onFiltersChange({ ...filters, finish: undefined });
          }}
          dismissLabel={t('cardBrowser.removeFilter', { filter: finishLabel })}
          className={CHIP_CLASS}
        >
          {finishLabel}
        </Tag>
      )}
      <Button variant="ghost" size="sm" onClick={onReset} className="min-h-8 md:min-h-0">
        {t('cardBrowser.reset')}
      </Button>
    </div>
  );
}
