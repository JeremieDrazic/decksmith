import type { TFunction } from 'i18next';
import { Gem } from 'lucide-react';
import type { ReactNode } from 'react';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, FilterChip, ManaSymbol, SheetStack, SheetStackRoot } from '@decksmith/web-ui';
import type { FilterChipProps } from '@decksmith/web-ui';

import { MatchOpSchema, type MatchOp } from '@decksmith/schema/card/search';
import type { CardSet } from '@decksmith/schema/card/sets';

import type { CardFilterCriterion } from './card-filter-criterion.types';
import type { CardFilters } from './card-filters.types';
import { CardFilterControl } from './CardFilterControl';
import { ConnectedSetSymbol } from './connected/ConnectedSetSymbol';
import { filterControlSize } from './filter-control-size';
import { isCardFiltersEmpty } from './is-card-filters-empty';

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
 * The card-type terms as one value, each through the same `keywordLabels` translation as the
 * field's chips (a raw term falls back to itself).
 */
function termsLabel(t: TFunction, terms: string[]): string {
  return terms
    .map((term) =>
      t(`cardBrowser.keywordLabels.${term}` as 'cardBrowser.keywordLabels.Flying', {
        defaultValue: term,
      })
    )
    .join(', ');
}

/** The colour of each rarity's gem, as in the reviewed exploration. */
const RARITY_GEM = {
  common: 'text-rarity-common',
  uncommon: 'text-rarity-uncommon',
  rare: 'text-rarity-rare',
  mythic: 'text-rarity-mythic',
  special: 'text-rarity-special',
  bonus: 'text-rarity-bonus',
} as const;

/**
 * One filter chip: its React key, the criterion it edits (`id`, the panel control its editor
 * shows) and its label, its value, a glyph or an MTG symbol that means something (a gem in the
 * rarity's colour, mana pips), and the filter state its removal leads to.
 */
type ActiveChip = {
  key: string;
  id: CardFilterCriterion;
  criterion: string;
  value: string;
  icon?: ReactNode;
  symbol?: ReactNode;
  manaTone?: FilterChipProps['manaTone'];
  patch: Partial<CardFilters>;
};

/**
 * Every active filter, in display order, as `Criterion: Value` chips. A multiple-choice dimension
 * gives one chip per value, whose removal drops just that value; colour identity (a set), card
 * type (terms) and Oracle text (free text) give one chip that clears the dimension. `pipSize` sizes
 * the mana pips to the chip.
 */
function activeChips(
  t: TFunction,
  filters: CardFilters,
  pipSize: 'xs' | 'sm',
  cardSets: readonly CardSet[]
): ActiveChip[] {
  const chips: ActiveChip[] = [];
  const add = (
    id: Exclude<CardFilterCriterion, 'mana'>,
    value: string,
    patch: Partial<CardFilters>,
    {
      icon,
      symbol,
      manaTone,
      single = false,
      op,
    }: Pick<ActiveChip, 'icon' | 'symbol' | 'manaTone'> & { single?: boolean; op?: MatchOp } = {}
  ) =>
    chips.push({
      // A criterion holds each value once, so the pair is a unique React key. A criterion shown as
      // one chip keys on the criterion alone: its value changes as it is edited, and a key change
      // would remount the chip and close its editor under the user's typing.
      key: single ? id : `${id}-${value}`,
      id,
      // From two values, the criterion names how they combine: "Keyword (all)".
      criterion: op
        ? t('cardBrowser.criterionWithOp', {
            criterion: t(`cardBrowser.criteria.${id}`),
            op: t(`cardBrowser.matchOpInChip.${op}`),
          })
        : t(`cardBrowser.criteria.${id}`),
      value,
      icon,
      symbol,
      manaTone,
      patch,
    });
  const { colors, identity, rarities, sets } = filters;
  for (const color of colors) {
    const patch = { colors: colors.filter((value) => value !== color) };
    add('color', t(`cardBrowser.colors.${color}`), patch, {
      symbol: <ManaSymbol symbol={color} size={pipSize} />,
      manaTone: color,
    });
  }
  if (identity.length > 0) {
    const pips = (
      <span className="flex items-center gap-0.5">
        {identity.map((color) => (
          <ManaSymbol key={color} symbol={color} size={pipSize} />
        ))}
      </span>
    );
    const names = identity.map((color) => t(`cardBrowser.colors.${color}`)).join(', ');
    add('identity', names, { identity: [] }, { symbol: pips, single: true });
  }
  const cardType = filters.cardType ?? [];
  if (cardType.length > 0) {
    add(
      'cardType',
      termsLabel(t, cardType),
      { cardType: [] },
      {
        single: true,
        // Card types combine with All unless the user picked Any.
        op: cardType.length > 1 ? (filters.cardTypeOp ?? MatchOpSchema.enum.and) : undefined,
      }
    );
  }
  if (filters.oracle) {
    add('oracle', filters.oracle, { oracle: undefined }, { single: true });
  }
  // A gem in the rarity's colour, as in the reviewed exploration.
  for (const rarity of rarities) {
    const patch = { rarities: rarities.filter((item) => item !== rarity) };
    add('rarity', t(`cardBrowser.rarities.${rarity}`), patch, {
      icon: <Gem className={RARITY_GEM[rarity]} />,
    });
  }
  const mana = manaChip(filters.cmcMin, filters.cmcMax);
  if (mana !== null) {
    chips.push({
      key: 'mana',
      id: 'mana',
      criterion: t('cardBrowser.manaValue'),
      value: t('cardBrowser.manaCondition', {
        operator: t(`cardBrowser.manaOperators.${mana.operator}`),
        value: mana.value,
      }),
      patch: { cmcMin: undefined, cmcMax: undefined },
    });
  }
  const formats = filters.formats ?? [];
  for (const format of formats) {
    const patch = { formats: formats.filter((item) => item !== format) };
    add('format', t(`cardBrowser.formats.${format}`), patch);
  }
  // One chip per edition: its symbol and its uppercased code (e.g. "FDN"); the full name lives in
  // the picker. The code is the chip's text, so the symbol is decorative, and an edition without
  // a symbol (none, not in the list, or not fetched) gets nothing rather than its code twice.
  for (const code of sets) {
    const version = cardSets.find((cardSet) => cardSet.code === code)?.symbolVersion ?? null;
    add(
      'edition',
      code.toUpperCase(),
      { sets: sets.filter((item) => item !== code) },
      version === null
        ? undefined
        : {
            symbol: (
              <ConnectedSetSymbol code={code} version={version} size={pipSize} fallback="none" />
            ),
          }
    );
  }
  // An unknown finish from a hand-edited URL falls back to the raw string.
  const finishes = filters.finishes ?? [];
  for (const finish of finishes) {
    const label = t(`cardBrowser.finishes.${finish}` as 'cardBrowser.finishes.foil', {
      defaultValue: finish,
    });
    add('finish', label, {
      finishes: finishes.filter((item) => item !== finish),
    });
  }
  // The any/all operator stays when a keyword goes: it is the user's choice.
  const keywords = filters.keywords ?? [];
  // Keywords combine with Any unless the user picked All.
  const keywordsOp =
    keywords.length > 1 ? (filters.keywordsOp ?? MatchOpSchema.enum.or) : undefined;
  for (const keyword of keywords) {
    const rest = keywords.filter((value) => value !== keyword);
    add('keyword', keyword, { keywords: rest.length > 0 ? rest : undefined }, { op: keywordsOp });
  }
  return chips;
}

/**
 * The active filters as `Criterion: Value` filter chips above the results. Pressing a chip opens
 * its criterion's editor anchored to it — the same {@link CardFilterControl} as in the Filters
 * panel, editing the filters live; its cross removes only that filter. Renders nothing when no
 * filter is active.
 *
 * @param filters - The active filter state (colours, rarity, …).
 * @param onFiltersChange - Called with the fields that changed (a patch); a removal drops that one
 *   filter.
 * @param onReset - Clears every filter.
 * @param onEmptied - Called when a removal (or reset) clears the last active filter, so the
 *   group is about to unmount. The route moves focus to the results region, since the group
 *   can no longer hold it and focus would otherwise fall to `document.body` (WCAG 2.4.3).
 * @param sets - The set list, for the edition chips' symbols and the edition editor (server data
 *   the route fetches).
 * @param keywords - The keyword vocabulary for the keyword editor (server data the route fetches).
 * @param wide - The seeded viewport shape: the chips' size, and a popover editor (wide) or a
 *   bottom sheet (narrow).
 */
export function ActiveFilterChips({
  filters,
  onFiltersChange,
  onReset,
  onEmptied,
  sets,
  keywords,
  wide,
}: {
  filters: CardFilters;
  onFiltersChange: (patch: Partial<CardFilters>) => void;
  onReset: () => void;
  onEmptied: () => void;
  sets: CardSet[];
  keywords: string[];
  wide: boolean;
}) {
  const { t } = useTranslation('common');
  // A pip one step below the chip's 16px icons in a 32px chip (a filled disc reads larger).
  const pipSize = wide ? 'xs' : 'sm';
  const chips = activeChips(t, filters, pipSize, sets);
  // When a chip's remove button unmounts, move focus to the group rather than letting it fall
  // to the document body (WCAG 2.4.3). Focusing before the removal keeps the group focused
  // while the remaining chips re-render.
  const groupRef = useRef<HTMLDivElement>(null);
  // Removes one filter, then parks focus so it never falls to `document.body`: on the group
  // while chips remain, but on the results region (via `onEmptied`) when this was the last
  // filter, because the group itself is about to unmount. Both run synchronously before the
  // re-render, like the route's page-change focus move.
  const removeFilter = (patch: Partial<CardFilters>): void => {
    if (isCardFiltersEmpty({ ...filters, ...patch })) {
      onEmptied();
    } else {
      groupRef.current?.focus();
    }
    onFiltersChange(patch);
  };

  // An edit made in a chip's own editor can remove that chip (its last value unticked). Its popup
  // and trigger then unmount and focus would fall to the page, so once the popup is gone (the next
  // frame, when the row is no longer inert behind it) park focus as a removal does (WCAG 2.4.3).
  const editFilter = (key: string, patch: Partial<CardFilters>): void => {
    const next = { ...filters, ...patch };
    const stays = activeChips(t, next, pipSize, sets).some((chip) => chip.key === key);
    onFiltersChange(patch);
    if (!stays) {
      requestAnimationFrame(() => {
        if (isCardFiltersEmpty(next)) {
          onEmptied();
        } else {
          groupRef.current?.focus();
        }
      });
    }
  };

  if (isCardFiltersEmpty(filters)) {
    return null;
  }

  return (
    <div
      ref={groupRef}
      tabIndex={-1}
      role="group"
      aria-label={t('cardBrowser.activeFilters', { count: chips.length })}
      className={
        wide
          ? 'flex w-full flex-wrap items-center gap-2 border-t border-border-subtle pt-1.5 outline-none focus-visible:ring-2 focus-visible:ring-border-focus'
          : // On a phone the chips scroll on one row instead of wrapping, so a few filters never
            // push the results down the screen; each keeps its full width (`shrink-0`) and a
            // focused chip scrolls itself into view. The padding keeps a chip's focus ring inside
            // the scroll box, which clips anything past its edge.
            'flex w-full snap-x scroll-px-1 items-center gap-2 overflow-x-auto overscroll-x-contain border-t border-border-subtle p-1 pt-1.5 outline-none focus-visible:ring-2 focus-visible:ring-border-focus [&>*]:shrink-0 [&>*]:snap-start'
      }
    >
      {chips.map((chip) => {
        const criterion = t('cardBrowser.filterCriterion', { criterion: chip.criterion });
        const filter = `${criterion} ${chip.value}`;
        const control = (
          <CardFilterControl
            criterion={chip.id}
            filters={filters}
            onFiltersChange={(patch) => editFilter(chip.key, patch)}
            sets={sets}
            keywords={keywords}
            wide={wide}
          />
        );
        return (
          <FilterChip
            key={chip.key}
            size={filterControlSize(wide)}
            criterion={criterion}
            value={chip.value}
            icon={chip.icon}
            symbol={chip.symbol}
            manaTone={chip.manaTone}
            editLabel={t('cardBrowser.editFilter', { filter })}
            editorTitle={t('cardBrowser.editFilterTitle', { criterion: chip.criterion })}
            // On a phone a long list opens a sub-page of the sheet, as in the Filters panel.
            editor={
              wide ? (
                control
              ) : (
                <SheetStack>
                  <SheetStackRoot>{control}</SheetStackRoot>
                </SheetStack>
              )
            }
            closeLabel={t('actions.close')}
            sheet={!wide}
            onRemove={() => removeFilter(chip.patch)}
            removeLabel={t('cardBrowser.removeFilter', { filter })}
          />
        );
      })}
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
