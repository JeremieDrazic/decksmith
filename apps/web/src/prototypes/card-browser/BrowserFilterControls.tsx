import { useId } from 'react';
import { Check, SlidersHorizontal } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import {
  NumberField,
  NumberFieldGroup,
  NumberFieldInput,
  NumberFieldDecrement,
  NumberFieldIncrement,
  useMediaQuery,
  BREAKPOINTS,
  ManaSymbol,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Text,
  ToggleGroup,
  ToggleGroupItem,
  RarityBadge,
  Collapsible,
  CollapsibleTrigger,
  CollapsiblePanel,
  SearchableSelect,
  Field,
  FieldLabel,
  FieldDescription,
} from '@decksmith/web-ui';
import { ColorSchema, RaritySchema } from '@decksmith/schema/primitives/enums';
import { KeywordFilterField } from './KeywordFilterField';
import { CardPropertyFilters } from './CardPropertyFilters';
import { EditionIcon } from './EditionIcon';
import { prototypeCards } from './prototype-cards';
import type { AdvancedCriteria, BrowserFilters } from './card-browser.types';

const editions = [
  ...new Map(
    prototypeCards.map((card) => [card.setCode, card.setName ?? card.setCode.toUpperCase()])
  ),
].sort((left, right) => left[1].localeCompare(right[1]));
const formats = {
  commander: 'Commander',
  standard: 'Standard',
  pioneer: 'Pioneer',
  modern: 'Modern',
  legacy: 'Legacy',
  vintage: 'Vintage',
} as const;

/** Desktop quick controls and the complete mobile sheet share the same local filter state. */
export function BrowserFilterControls({
  filters,
  onChange,
  advanced = false,
  colorsOnly = false,
  rarityOnly = false,
  priceRangeInvalid = false,
}: {
  filters: BrowserFilters;
  onChange: (filters: BrowserFilters) => void;
  advanced?: boolean;
  colorsOnly?: boolean;
  rarityOnly?: boolean;
  priceRangeInvalid?: boolean;
}) {
  const { t, i18n } = useTranslation('common');
  const fieldId = useId();
  const criteria = filters.criteria ?? {};
  function changeCriterion(key: keyof AdvancedCriteria, value: string) {
    onChange({ ...filters, criteria: { ...criteria, [key]: value } });
  }
  const wide = useMediaQuery(BREAKPOINTS.md);
  function changeOperator(values: string[]) {
    const manaOperator = values.at(0);
    if (manaOperator === 'eq' || manaOperator === 'gte' || manaOperator === 'lte')
      onChange({ ...filters, manaOperator });
  }
  return (
    <div
      className={
        advanced
          ? 'grid gap-5 px-1 pb-2'
          : colorsOnly
            ? 'min-w-0 overflow-x-auto p-1'
            : 'flex flex-wrap items-center gap-4'
      }
    >
      {rarityOnly ? null : (
        <div>
          {advanced ? (
            <Text as="p" size="sm" weight="medium" className="mb-2">
              {t('cardBrowser.colorsLabel')}
            </Text>
          ) : null}
          <ToggleGroup
            multiple
            value={filters.colors}
            onValueChange={(colors) => onChange({ ...filters, colors })}
            aria-label={t('cardBrowser.colorsLabel')}
            spacing={1}
            size={wide ? 'sm' : 'lg'}
            className="max-w-full flex-wrap gap-0 md:gap-1"
          >
            {ColorSchema.options.map((color) => (
              <ToggleGroupItem
                key={color}
                value={color}
                aria-label={t(`cardBrowser.colors.${color}`)}
                className="relative size-11 min-h-11 min-w-11 p-0 md:size-8 md:min-h-0 md:min-w-0"
              >
                <span aria-hidden="true" className="flex items-center justify-center">
                  <ManaSymbol symbol={color} size={wide ? 'md' : 'lg'} />
                </span>
                {filters.colors.includes(color) ? (
                  <span
                    aria-hidden="true"
                    className="absolute -right-0.5 -bottom-0.5 grid size-3.5 place-items-center rounded-full bg-accent text-on-accent"
                  >
                    <Check className="size-2.5!" strokeWidth={3} />
                  </span>
                ) : null}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          {advanced ? (
            <FieldDescription className="mt-1 text-xs">
              {t('cardBrowser.colorsHelp')}
            </FieldDescription>
          ) : null}
        </div>
      )}
      {advanced ? (
        <div>
          <Text as="p" size="sm" weight="medium" className="mb-2">
            {t('cardBrowser.manaValue')}
          </Text>
          <div className="flex flex-wrap items-center gap-2">
            {wide ? (
              <Select
                value={filters.manaOperator}
                onValueChange={(value) => {
                  if (value) changeOperator([value]);
                }}
              >
                <SelectTrigger
                  aria-label={t('cardBrowser.manaOperator')}
                  controlSize={wide ? 'sm' : 'lg'}
                  className="w-36"
                >
                  <SelectValue>
                    {t(`cardBrowser.manaOperators.${filters.manaOperator}`)}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="bg-surface">
                  {(['eq', 'gte', 'lte'] as const).map((value) => (
                    <SelectItem key={value} value={value}>
                      {t(`cardBrowser.manaOperators.${value}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <ToggleGroup
                multiple={false}
                value={[filters.manaOperator]}
                onValueChange={changeOperator}
                aria-label={t('cardBrowser.manaOperator')}
                spacing={0}
                variant="secondary"
                size="lg"
                className="w-full"
              >
                {(['eq', 'gte', 'lte'] as const).map((value) => (
                  <ToggleGroupItem
                    key={value}
                    value={value}
                    className="min-w-0 flex-1 border-border-interactive px-2 aria-pressed:font-bold"
                  >
                    <Text size="xs">{t(`cardBrowser.manaOperators.${value}`)}</Text>
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            )}
            <NumberField
              className="w-full md:w-auto"
              min={0}
              step={1}
              value={filters.manaValue === '' ? null : Number(filters.manaValue)}
              onValueChange={(value) =>
                onChange({ ...filters, manaValue: value === null ? '' : String(value) })
              }
            >
              <NumberFieldGroup size={wide ? 'sm' : 'lg'} className="w-full">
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
      ) : null}
      {colorsOnly ? null : (
        <div className={advanced ? '' : 'w-40'}>
          {!wide && advanced ? (
            <fieldset>
              <legend className="mb-2">
                <Text size="sm" weight="medium">
                  {t('cardBrowser.rarity')}
                </Text>
              </legend>
              <ToggleGroup
                value={[filters.rarity || 'all']}
                onValueChange={(values) => {
                  const value = values.at(0);
                  onChange({ ...filters, rarity: value === 'all' ? '' : (value ?? '') });
                }}
                aria-label={t('cardBrowser.rarity')}
                className="flex flex-wrap gap-2"
              >
                <ToggleGroupItem value="all" className="min-h-11">
                  {t('cardBrowser.allRarities')}
                </ToggleGroupItem>
                {RaritySchema.options.map((rarity) => (
                  <ToggleGroupItem key={rarity} value={rarity} className="min-h-11">
                    <RarityBadge rarity={rarity} size="sm" aria-hidden="true" />
                    {t(`cardBrowser.rarities.${rarity}`)}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </fieldset>
          ) : (
            <>
              {advanced ? (
                <Text as="p" size="sm" weight="medium" className="mb-2">
                  {t('cardBrowser.rarity')}
                </Text>
              ) : null}
              <Select
                value={filters.rarity}
                onValueChange={(rarity) => onChange({ ...filters, rarity: rarity ?? '' })}
              >
                <SelectTrigger
                  aria-label={t('cardBrowser.rarity')}
                  controlSize={wide ? 'sm' : 'lg'}
                >
                  <SelectValue>
                    <span className="inline-flex items-center gap-2">
                      {RaritySchema.options.includes(
                        filters.rarity as (typeof RaritySchema.options)[number]
                      ) ? (
                        <span aria-hidden="true">
                          <RarityBadge
                            rarity={filters.rarity as (typeof RaritySchema.options)[number]}
                            size="sm"
                            className="size-2.5"
                          />
                        </span>
                      ) : null}
                      {filters.rarity
                        ? t(
                            `cardBrowser.rarities.${filters.rarity}` as 'cardBrowser.rarities.common'
                          )
                        : t('cardBrowser.allRarities')}
                    </span>
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className={advanced ? 'bg-surface' : undefined}>
                  <SelectItem value="">{t('cardBrowser.allRarities')}</SelectItem>
                  {RaritySchema.options.map((rarity) => (
                    <SelectItem key={rarity} value={rarity}>
                      <span className="inline-flex items-center gap-2">
                        <span aria-hidden="true">
                          <RarityBadge rarity={rarity} size="sm" className="size-2.5" />
                        </span>
                        {t(`cardBrowser.rarities.${rarity}`)}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </>
          )}
        </div>
      )}
      {advanced ? (
        <Collapsible className="pt-1">
          <CollapsibleTrigger className="min-h-11 cursor-pointer justify-between bg-surface px-3 font-semibold md:min-h-9">
            <span className="inline-flex items-center gap-2">
              <SlidersHorizontal aria-hidden="true" className="size-4 text-accent-text" />
              {t('cardBrowser.moreCriteria')}
            </span>
          </CollapsibleTrigger>
          <CollapsiblePanel className="grid gap-5 px-1 pt-3 pb-2">
            <CardPropertyFilters criteria={criteria} onChange={changeCriterion} />
            {(['edition', 'format'] as const).map((key) => {
              const options = key === 'edition' ? editions : Object.entries(formats);
              const emptyLabel = t(
                key === 'edition' ? 'cardBrowser.anyEdition' : 'cardBrowser.anyFormat'
              );
              const id = `${fieldId}-${key}`;
              return (
                <Field key={key} className="gap-1.5">
                  <FieldLabel variant="body" htmlFor={id}>
                    {t(`cardBrowser.criteria.${key}`)}
                  </FieldLabel>
                  <SearchableSelect
                    controlSize={wide ? 'sm' : 'lg'}
                    id={id}
                    label={t(`cardBrowser.criteria.${key}`)}
                    emptyMessage={t('cardBrowser.noMatchingOption')}
                    value={criteria[key] ?? ''}
                    options={[
                      { value: '', label: emptyLabel },
                      ...options.map(([value, name]) => ({
                        value,
                        label: name,
                        icon: key === 'edition' ? <EditionIcon code={value} /> : undefined,
                      })),
                    ]}
                    onChange={(value) => changeCriterion(key, value)}
                  />
                </Field>
              );
            })}
            {(['cardType', 'oracle'] as const).map((key) => (
              <KeywordFilterField
                key={key}
                kind={key}
                value={criteria[key] ?? ''}
                onChange={(value) => changeCriterion(key, value)}
              />
            ))}
            <div className="grid grid-cols-2 gap-3">
              {(['minimumPrice', 'maximumPrice'] as const).map((key) => {
                const id = `${fieldId}-${key}`;
                const value = criteria[key];
                return (
                  <Field key={key} className="min-w-0 gap-1.5" invalid={priceRangeInvalid}>
                    <FieldLabel variant="body" htmlFor={id}>
                      {t(`cardBrowser.criteria.${key}`)}
                    </FieldLabel>
                    <NumberField
                      id={id}
                      locale={i18n.resolvedLanguage}
                      min={0}
                      step={0.01}
                      format={{ maximumFractionDigits: 2 }}
                      value={value ? Number(value) : null}
                      onValueChange={(next) =>
                        changeCriterion(key, next === null ? '' : String(next))
                      }
                    >
                      <NumberFieldGroup size={wide ? 'sm' : 'lg'} className="w-full">
                        <NumberFieldDecrement
                          aria-label={t('cardBrowser.lowerPrice', {
                            label: t(`cardBrowser.criteria.${key}`),
                          })}
                        />
                        <NumberFieldInput
                          inputMode="decimal"
                          aria-invalid={priceRangeInvalid || undefined}
                          aria-describedby={
                            priceRangeInvalid ? `${fieldId}-price-error` : undefined
                          }
                          className="min-w-0 flex-1 px-1"
                        />
                        <NumberFieldIncrement
                          aria-label={t('cardBrowser.raisePrice', {
                            label: t(`cardBrowser.criteria.${key}`),
                          })}
                        />
                      </NumberFieldGroup>
                    </NumberField>
                  </Field>
                );
              })}
            </div>
            {priceRangeInvalid ? (
              <p id={`${fieldId}-price-error`} role="alert" className="text-sm text-error-text">
                {t('cardBrowser.invalidPriceRange')}
              </p>
            ) : null}
            <CardPropertyFilters section="stats" criteria={criteria} onChange={changeCriterion} />
          </CollapsiblePanel>
        </Collapsible>
      ) : null}
    </div>
  );
}
