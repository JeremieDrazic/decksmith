import { useId } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  NumberField,
  NumberFieldGroup,
  NumberFieldInput,
  NumberFieldDecrement,
  NumberFieldIncrement,
  useMediaQuery,
  BREAKPOINTS,
  Collapsible,
  CollapsibleTrigger,
  CollapsiblePanel,
  SearchableSelect,
  Field,
  FieldLabel,
} from '@decksmith/web-ui';
import { KeywordFilterField } from './KeywordFilterField';
import { CardPropertyFilters } from './CardPropertyFilters';
import { EditionIcon } from './EditionIcon';
import { prototypeCards } from './prototype-cards';
import type { AdvancedCriteria } from './card-browser.types';
import type { BrowserFilterControls } from './BrowserFilterControls';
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

/** Composes searchable metadata, text suggestions, price bounds and characteristics. */
export function BrowserAdvancedFilters({
  filters,
  onChange,
  priceRangeInvalid = false,
}: Parameters<typeof BrowserFilterControls>[0]) {
  const { t, i18n } = useTranslation('common');
  const fieldId = useId();
  const criteria = filters.criteria ?? {};
  function changeCriterion(key: keyof AdvancedCriteria, value: string) {
    onChange({ ...filters, criteria: { ...criteria, [key]: value } });
  }
  const wide = useMediaQuery(BREAKPOINTS.md);
  return (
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
                searchLabel={t(
                  key === 'edition' ? 'cardBrowser.searchEditions' : 'cardBrowser.searchFormats'
                )}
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
                  onValueChange={(next) => changeCriterion(key, next === null ? '' : String(next))}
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
                      aria-describedby={priceRangeInvalid ? `${fieldId}-price-error` : undefined}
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
  );
}
