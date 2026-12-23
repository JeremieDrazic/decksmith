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
  const { colors, rarity } = filters;
  // When a chip's dismiss button unmounts, move focus to the group rather than letting
  // it fall to the document body (WCAG 2.4.3). Focusing before the removal keeps the
  // group focused while the remaining chips re-render.
  const groupRef = useRef<HTMLDivElement>(null);
  const focusGroup = (): void => groupRef.current?.focus();

  if (colors.length === 0 && rarity === '') {
    return null;
  }

  return (
    <div
      ref={groupRef}
      tabIndex={-1}
      role="group"
      aria-label={t('cardBrowser.activeFilters', { count: colors.length + (rarity ? 1 : 0) })}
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
      <Button variant="ghost" size="sm" onClick={onReset} className="min-h-8 md:min-h-0">
        {t('cardBrowser.reset')}
      </Button>
    </div>
  );
}
