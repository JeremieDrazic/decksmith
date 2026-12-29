import type { TFunction } from 'i18next';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';

import type { Color } from '@decksmith/schema/primitives/enums';
import { Button, ManaSymbol, Tag } from '@decksmith/web-ui';

import type { CardFilters } from './card-filters.types';
import { isCardFiltersEmpty } from './is-card-filters-empty';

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
 * The combined chip label for the card-type filter: the criterion name and its terms, each
 * shown through the same `keywordLabels` translation as the field's tags (a raw term falls
 * back to itself). `null` when no term is set. (Oracle text is one free-text string, shown
 * verbatim, so it does not go through here.)
 */
function keywordTermsLabel(t: TFunction, terms: string[]): string | null {
  if (terms.length === 0) {
    return null;
  }
  const names = terms.map((term) =>
    t(`cardBrowser.keywordLabels.${term}` as 'cardBrowser.keywordLabels.Flying', {
      defaultValue: term,
    })
  );
  return `${t('cardBrowser.criteria.cardType')} · ${names.join(', ')}`;
}

/**
 * Drops one keyword from the filter state. The any/all operator stays: it is the user's choice,
 * and acts again once two keywords are selected.
 */
function withoutKeyword(filters: CardFilters, keyword: string): CardFilters {
  const next = (filters.keywords ?? []).filter((value) => value !== keyword);
  return { ...filters, keywords: next.length > 0 ? next : undefined };
}

/**
 * Removable chips for the active colour and rarity filters, mirroring the reference
 * (`BrowserActiveFilters`). Renders nothing when no filter is active.
 *
 * @param filters - The active filter state (colours, rarity, …).
 * @param onFiltersChange - Called with the next filter state; a chip removal clears its dimension.
 * @param onReset - Clears every filter.
 * @param onEmptied - Called when a removal (or reset) clears the last active filter, so the
 *   group is about to unmount. The route moves focus to the results region, since the group
 *   can no longer hold it and focus would otherwise fall to `document.body` (WCAG 2.4.3).
 */
export function ActiveFilterChips({
  filters,
  onFiltersChange,
  onReset,
  onEmptied,
}: {
  filters: CardFilters;
  onFiltersChange: (filters: CardFilters) => void;
  onReset: () => void;
  onEmptied: () => void;
}) {
  const { t } = useTranslation('common');
  const { colors, identity, rarities } = filters;
  // Colour identity is one chip ("Color identity · White, Blue"), not per-colour pips —
  // keeping it visually distinct from the `colors` mana chips above.
  const identityLabel =
    identity.length === 0
      ? null
      : `${t('cardBrowser.criteria.identity')} · ${identity
          .map((color) => t(`cardBrowser.colors.${color}`))
          .join(', ')}`;
  // Card type is one chip listing its terms (free text, ANDed), like identity — not one chip
  // per term. Oracle text is one free-text substring, shown verbatim beside its criterion.
  const cardTypeLabel = keywordTermsLabel(t, filters.cardType ?? []);
  const oracleLabel = filters.oracle
    ? `${t('cardBrowser.criteria.oracle')} · ${filters.oracle}`
    : null;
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
  // Finish is a known set of values with their own labels, so the chip reads "Foil", not a
  // code; an unknown value from a hand-edited URL falls back to the raw string.
  const finishes = filters.finishes ?? [];
  const finishLabel = (finish: string) =>
    t(`cardBrowser.finishes.${finish}` as 'cardBrowser.finishes.foil', { defaultValue: finish });
  // When a chip's dismiss button unmounts, move focus to the group rather than letting
  // it fall to the document body (WCAG 2.4.3). Focusing before the removal keeps the
  // group focused while the remaining chips re-render.
  const groupRef = useRef<HTMLDivElement>(null);
  // Removes one dimension, then parks focus so it never falls to `document.body`: on the
  // group while chips remain, but on the results region (via `onEmptied`) when this was the
  // last filter, because the group itself is about to unmount. Both run synchronously before
  // the re-render, like the route's page-change focus move.
  const removeFilter = (next: CardFilters): void => {
    if (isCardFiltersEmpty(next)) {
      onEmptied();
    } else {
      groupRef.current?.focus();
    }
    onFiltersChange(next);
  };

  if (isCardFiltersEmpty(filters)) {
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
          rarities.length +
          (manaLabel ? 1 : 0) +
          (formatLabel ? 1 : 0) +
          filters.sets.length +
          finishes.length +
          (filters.keywords?.length ?? 0),
      })}
      className="mt-2 flex w-full flex-wrap items-center gap-2 border-t border-border-subtle pt-2 outline-none"
    >
      {colors.map((color) => (
        <Tag
          key={color}
          tone="default"
          onDismiss={() =>
            removeFilter({ ...filters, colors: colors.filter((value) => value !== color) })
          }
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
          onDismiss={() => removeFilter({ ...filters, identity: [] })}
          dismissLabel={t('cardBrowser.removeFilter', { filter: identityLabel })}
          className={CHIP_CLASS}
        >
          {identityLabel}
        </Tag>
      )}
      {cardTypeLabel === null ? null : (
        <Tag
          tone="accent"
          onDismiss={() => removeFilter({ ...filters, cardType: [] })}
          dismissLabel={t('cardBrowser.removeFilter', { filter: cardTypeLabel })}
          className={CHIP_CLASS}
        >
          {cardTypeLabel}
        </Tag>
      )}
      {oracleLabel === null ? null : (
        <Tag
          tone="accent"
          onDismiss={() => removeFilter({ ...filters, oracle: undefined })}
          dismissLabel={t('cardBrowser.removeFilter', { filter: oracleLabel })}
          className={CHIP_CLASS}
        >
          {oracleLabel}
        </Tag>
      )}
      {rarities.map((rarity) => (
        <Tag
          key={rarity}
          tone="accent"
          onDismiss={() =>
            removeFilter({ ...filters, rarities: rarities.filter((item) => item !== rarity) })
          }
          dismissLabel={t('cardBrowser.removeFilter', {
            filter: t(`cardBrowser.rarities.${rarity}`),
          })}
          className={CHIP_CLASS}
        >
          {t(`cardBrowser.rarities.${rarity}`)}
        </Tag>
      ))}
      {manaLabel === null ? null : (
        <Tag
          tone="accent"
          onDismiss={() => removeFilter({ ...filters, cmcMin: undefined, cmcMax: undefined })}
          dismissLabel={t('cardBrowser.removeFilter', { filter: manaLabel })}
          className={CHIP_CLASS}
        >
          {manaLabel}
        </Tag>
      )}
      {formatLabel === null ? null : (
        <Tag
          tone="accent"
          onDismiss={() => removeFilter({ ...filters, format: undefined })}
          dismissLabel={t('cardBrowser.removeFilter', { filter: formatLabel })}
          className={CHIP_CLASS}
        >
          {formatLabel}
        </Tag>
      )}
      {/* One chip per selected edition (uppercased code, e.g. "FDN"); the full name lives
          in the picker. Each dismiss removes just its own code. */}
      {filters.sets.map((code) => (
        <Tag
          key={code}
          tone="accent"
          onDismiss={() =>
            removeFilter({ ...filters, sets: filters.sets.filter((value) => value !== code) })
          }
          dismissLabel={t('cardBrowser.removeFilter', { filter: code.toUpperCase() })}
          className={CHIP_CLASS}
        >
          {code.toUpperCase()}
        </Tag>
      ))}
      {finishes.map((finish) => (
        <Tag
          key={finish}
          tone="accent"
          onDismiss={() =>
            removeFilter({ ...filters, finishes: finishes.filter((item) => item !== finish) })
          }
          dismissLabel={t('cardBrowser.removeFilter', { filter: finishLabel(finish) })}
          className={CHIP_CLASS}
        >
          {finishLabel(finish)}
        </Tag>
      ))}
      {/* One chip per selected keyword (raw English value, e.g. "Flying"); the any/all
          operator lives in the picker. Each dismiss removes just its own keyword; the operator
          stays, as the user's choice. */}
      {(filters.keywords ?? []).map((keyword) => (
        <Tag
          key={keyword}
          tone="accent"
          onDismiss={() => removeFilter(withoutKeyword(filters, keyword))}
          dismissLabel={t('cardBrowser.removeFilter', { filter: keyword })}
          className={CHIP_CLASS}
        >
          {keyword}
        </Tag>
      ))}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          // Reset always empties the group, so move focus to the results region before the
          // group unmounts, same as the last-chip removal above.
          onEmptied();
          onReset();
        }}
        className="min-h-8 md:min-h-0"
      >
        {t('cardBrowser.reset')}
      </Button>
    </div>
  );
}
