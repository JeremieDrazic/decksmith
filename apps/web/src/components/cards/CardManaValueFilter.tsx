import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Text,
  ToggleGroup,
  ToggleGroupItem,
} from '@decksmith/web-ui';

import { filterControlSize } from './filter-control-size';

/** The mana-value comparisons the UI offers (inclusive), mirroring the reviewed reference. */
type ManaOperator = 'eq' | 'gte' | 'lte';
const MANA_OPERATORS: readonly ManaOperator[] = ['eq', 'gte', 'lte'];

/**
 * The single operator an inclusive `cmcMin`/`cmcMax` pair represents, or `null` when it has
 * no operator form: nothing set, or a true `min < max` interval (only reachable by a
 * hand-edited URL, which the operator UI cannot show).
 */
function committedOperator(
  cmcMin: number | undefined,
  cmcMax: number | undefined
): ManaOperator | null {
  if (cmcMin !== undefined && cmcMax !== undefined) {
    return cmcMin === cmcMax ? 'eq' : null;
  }
  if (cmcMin !== undefined) {
    return 'gte';
  }
  if (cmcMax !== undefined) {
    return 'lte';
  }
  return null;
}

/** The single value a committed range shows (its set bound), or `null` when nothing is set. */
function committedValue(cmcMin: number | undefined, cmcMax: number | undefined): number | null {
  if (cmcMin !== undefined) {
    return cmcMin; // `eq` (min === max) and `gte` both read the minimum.
  }
  if (cmcMax !== undefined) {
    return cmcMax; // `lte` reads the maximum.
  }
  return null;
}

/**
 * Maps a UI (operator, value) onto the inclusive bounds the API expects. An empty value
 * clears the filter (both bounds `undefined`).
 */
function toManaRange(
  operator: ManaOperator,
  value: number | null
): { cmcMin?: number; cmcMax?: number } {
  if (value === null) {
    return {};
  }
  if (operator === 'eq') {
    return { cmcMin: value, cmcMax: value };
  }
  if (operator === 'gte') {
    return { cmcMin: value };
  }
  return { cmcMax: value };
}

/**
 * The mana-value (converted mana cost) filter: a comparison operator (`= / ≥ / ≤`) and a
 * number, mapped onto the API's inclusive `cmcMin`/`cmcMax`. The operator is a Select on
 * wide viewports and a toggle group on narrow ones, matching the reviewed reference.
 *
 * The committed state lives in the URL (via `cmcMin`/`cmcMax`); only the operator chosen
 * *before* a value is typed is local — once a value exists the operator is derived from the
 * bounds, so there is no state to keep in sync and no effect.
 *
 * @param cmcMin - The inclusive lower bound, or undefined.
 * @param cmcMax - The inclusive upper bound, or undefined.
 * @param onChange - Called with the next bounds (an empty object clears the filter).
 * @param wide - The seeded viewport shape (from the route), not a local media query, so the
 *   operator control never flashes the mobile shape on a desktop reload.
 */
export function CardManaValueFilter({
  cmcMin,
  cmcMax,
  onChange,
  wide,
}: {
  cmcMin: number | undefined;
  cmcMax: number | undefined;
  onChange: (next: { cmcMin?: number; cmcMax?: number }) => void;
  wide: boolean;
}) {
  const { t } = useTranslation('common');
  const committed = committedOperator(cmcMin, cmcMax);
  // Pending operator: only consulted while no value is set (the committed one wins once a
  // bound exists). A plain draft, so picking `≤` before typing a number does not snap back.
  const [pendingOperator, setPendingOperator] = useState<ManaOperator>('eq');
  const operator = committed ?? pendingOperator;
  const value = committedValue(cmcMin, cmcMax);

  const changeOperator = (next: ManaOperator): void => {
    setPendingOperator(next);
    // Re-commit only when a value already exists; otherwise this is a pending choice with
    // no URL effect yet.
    if (value !== null) {
      onChange(toManaRange(next, value));
    }
  };

  return (
    <div>
      <Text as="p" size="sm" weight="medium" className="mb-2">
        {t('cardBrowser.manaValue')}
      </Text>
      <div className="flex flex-wrap items-center gap-2">
        {wide ? (
          <Select
            value={operator}
            onValueChange={(next) => {
              if (next === 'eq' || next === 'gte' || next === 'lte') {
                changeOperator(next);
              }
            }}
          >
            <SelectTrigger
              aria-label={t('cardBrowser.manaOperator')}
              controlSize={filterControlSize(wide)}
              className="w-36"
            >
              <SelectValue>{t(`cardBrowser.manaOperators.${operator}`)}</SelectValue>
            </SelectTrigger>
            <SelectContent className="bg-surface">
              {MANA_OPERATORS.map((option) => (
                <SelectItem key={option} value={option}>
                  {t(`cardBrowser.manaOperators.${option}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <ToggleGroup
            multiple={false}
            value={[operator]}
            onValueChange={(values) => {
              const next = values.at(0);
              if (next === 'eq' || next === 'gte' || next === 'lte') {
                changeOperator(next);
              }
            }}
            aria-label={t('cardBrowser.manaOperator')}
            spacing={0}
            variant="secondary"
            size="lg"
            className="w-full"
          >
            {MANA_OPERATORS.map((option) => (
              <ToggleGroupItem
                key={option}
                value={option}
                className="min-w-0 flex-1 border-border-interactive px-2 aria-pressed:font-bold"
              >
                <Text size="xs">{t(`cardBrowser.manaOperators.${option}`)}</Text>
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        )}
        <NumberField
          className="w-full md:w-auto"
          min={0}
          step={1}
          format={{ maximumFractionDigits: 0 }}
          value={value}
          onValueChange={(next) => {
            // Preserve the chosen operator when the value is cleared: without this, clearing
            // a URL-derived value drops the bounds, so the derived operator falls back to the
            // default and a visible ≥/≤ would flip to =.
            setPendingOperator(operator);
            // The URL schema stores integers (`cmcMin`/`cmcMax` are `.int()`); never emit a
            // fractional value it would reject and discard.
            onChange(toManaRange(operator, next === null ? null : Math.trunc(next)));
          }}
        >
          <NumberFieldGroup size={filterControlSize(wide)} className="w-full">
            <NumberFieldDecrement
              className="min-w-11 justify-center md:min-w-0"
              aria-label={t('cardBrowser.decreaseMana')}
            />
            <NumberFieldInput
              aria-label={t('cardBrowser.manaValue')}
              className="flex-1 md:w-11 md:flex-none"
            />
            <NumberFieldIncrement
              className="min-w-11 justify-center md:min-w-0"
              aria-label={t('cardBrowser.increaseMana')}
            />
          </NumberFieldGroup>
        </NumberField>
      </div>
    </div>
  );
}
