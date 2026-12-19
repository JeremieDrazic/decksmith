import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ColorSchema } from '@decksmith/schema/primitives/enums';
import {
  Field,
  useMediaQuery,
  BREAKPOINTS,
  FieldLabel,
  FieldDescription,
  Text,
  ManaSymbol,
  ToggleGroup,
  ToggleGroupItem,
  NumberField,
  NumberFieldGroup,
  NumberFieldInput,
  NumberFieldDecrement,
  NumberFieldIncrement,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@decksmith/web-ui';
import type { AdvancedCriteria } from './card-browser.types';

export function CardPropertyFilters({
  criteria,
  onChange,
  section = 'colors',
}: {
  section?: 'colors' | 'stats';
  criteria: AdvancedCriteria;
  onChange: (key: keyof AdvancedCriteria, value: string) => void;
}) {
  const { t } = useTranslation('common');
  const id = useId();
  const wide = useMediaQuery(BREAKPOINTS.md);
  const [operators, setOperators] = useState<Record<string, string>>({});
  return (
    <div className="grid gap-5">
      {section === 'colors' ? (
        <>
          <Field className="gap-2">
            <Text as="p" size="sm" weight="medium">
              {t('cardBrowser.criteria.identity')}
            </Text>
            <ToggleGroup
              multiple
              value={criteria.identity?.split(',') ?? []}
              onValueChange={(colors) => {
                const selected =
                  colors.includes('C') && !criteria.identity?.includes('C')
                    ? ['C']
                    : colors.filter((color) => color !== 'C');
                onChange('identity', selected.join(','));
              }}
              aria-label={t('cardBrowser.criteria.identity')}
              size={wide ? 'sm' : 'lg'}
              spacing={1}
              className="flex-wrap"
            >
              {ColorSchema.options.map((color) => (
                <ToggleGroupItem
                  key={color}
                  value={color}
                  aria-label={t('cardBrowser.identityColor', {
                    color: t(`cardBrowser.colors.${color}`),
                  })}
                  className="size-11 min-w-11 p-0 md:size-8 md:min-w-8 aria-pressed:bg-accent-subtle aria-pressed:ring-2 aria-pressed:ring-border-focus"
                >
                  <ManaSymbol symbol={color} size={wide ? 'md' : 'lg'} />
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            <FieldDescription>{t('cardBrowser.identityHelp')}</FieldDescription>
          </Field>
          <Field className="gap-2">
            <Text as="p" size="sm" weight="medium">
              {t('cardBrowser.criteria.finish')}
            </Text>
            <ToggleGroup
              value={[criteria.finish === '' ? 'all' : (criteria.finish ?? 'all')]}
              onValueChange={([finish]) =>
                onChange('finish', finish === 'all' ? '' : (finish ?? ''))
              }
              aria-label={t('cardBrowser.criteria.finish')}
              size={wide ? 'sm' : 'lg'}
              spacing={1}
              className="w-full flex-wrap"
            >
              {['all', 'nonfoil', 'foil', 'etched'].map((finish) => (
                <ToggleGroupItem
                  key={finish}
                  value={finish}
                  className="min-h-11 md:min-h-8 border border-border-interactive px-3 aria-pressed:border-accent-border"
                >
                  {t(`cardBrowser.finishes.${finish}` as 'cardBrowser.finishes.all')}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </Field>
        </>
      ) : (
        <div className="grid gap-3">
          <Text size="sm" weight="medium">
            {t('cardBrowser.statsTitle')}
          </Text>
          {(['power', 'toughness', 'loyalty', 'defense'] as const).map((key) => {
            const [operator = operators[key] ?? 'eq', raw = ''] = criteria[key]?.split(':') ?? [];
            const controlId = `${id}-${key}`;
            return (
              <Field key={key} className="gap-1.5">
                <FieldLabel variant="body" htmlFor={controlId}>
                  {t(`cardBrowser.criteria.${key}`)}
                </FieldLabel>
                <div className="grid min-w-0 gap-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
                  {wide ? (
                    <Select
                      value={operator}
                      onValueChange={(next) => {
                        if (next) {
                          setOperators((previous) => ({ ...previous, [key]: next }));
                          if (raw) onChange(key, `${next}:${raw}`);
                        }
                      }}
                    >
                      <SelectTrigger
                        aria-label={t('cardBrowser.compareProperty', {
                          property: t(`cardBrowser.criteria.${key}`),
                        })}
                        controlSize={wide ? 'sm' : 'lg'}
                      >
                        <SelectValue>
                          {t(
                            `cardBrowser.manaOperators.${operator}` as 'cardBrowser.manaOperators.eq'
                          )}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent className="bg-surface">
                        {(['eq', 'gte', 'lte'] as const).map((op) => (
                          <SelectItem key={op} value={op}>
                            {t(`cardBrowser.manaOperators.${op}`)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <ToggleGroup
                      aria-label={t('cardBrowser.compareProperty', {
                        property: t(`cardBrowser.criteria.${key}`),
                      })}
                      size="lg"
                      spacing={0}
                      variant="secondary"
                      className="w-full"
                      value={[operator]}
                      onValueChange={([next]) => {
                        if (next) {
                          setOperators((previous) => ({ ...previous, [key]: next }));
                          if (raw) onChange(key, `${next}:${raw}`);
                        }
                      }}
                    >
                      {(['eq', 'gte', 'lte'] as const).map((op) => (
                        <ToggleGroupItem key={op} value={op} className="flex-1 px-2">
                          {t(`cardBrowser.manaOperators.${op}`)}
                        </ToggleGroupItem>
                      ))}
                    </ToggleGroup>
                  )}
                  <NumberField
                    id={controlId}
                    step={1}
                    value={raw === '' ? null : Number(raw)}
                    onValueChange={(value) =>
                      onChange(key, value === null ? '' : `${operator}:${value}`)
                    }
                  >
                    <NumberFieldGroup size={wide ? 'sm' : 'lg'} className="w-full">
                      <NumberFieldDecrement
                        className="px-2"
                        aria-label={t('cardBrowser.lowerPrice', {
                          label: t(`cardBrowser.criteria.${key}`),
                        })}
                      />
                      <NumberFieldInput className="min-w-0 flex-1" />
                      <NumberFieldIncrement
                        className="px-2"
                        aria-label={t('cardBrowser.raisePrice', {
                          label: t(`cardBrowser.criteria.${key}`),
                        })}
                      />
                    </NumberFieldGroup>
                  </NumberField>
                </div>
              </Field>
            );
          })}
          <Text as="p" size="sm" tone="muted" className="mt-3 leading-snug">
            {t('cardBrowser.statsHelp')}
          </Text>
        </div>
      )}
    </div>
  );
}
