import { useTranslation } from 'react-i18next';
import {
  NumberField,
  NumberFieldGroup,
  NumberFieldInput,
  NumberFieldDecrement,
  NumberFieldIncrement,
  useMediaQuery,
  BREAKPOINTS,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Text,
  ToggleGroup,
  ToggleGroupItem,
} from '@decksmith/web-ui';
import type { BrowserFilterControls } from './BrowserFilterControls';
/** Shares inclusive mana comparisons across desktop controls and mobile choices. */
export function BrowserManaFilter({
  filters,
  onChange,
}: Parameters<typeof BrowserFilterControls>[0]) {
  const { t } = useTranslation('common');
  const wide = useMediaQuery(BREAKPOINTS.md);
  function changeOperator(values: string[]) {
    const manaOperator = values.at(0);
    if (manaOperator === 'eq' || manaOperator === 'gte' || manaOperator === 'lte')
      onChange({ ...filters, manaOperator });
  }
  return (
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
              <SelectValue>{t(`cardBrowser.manaOperators.${filters.manaOperator}`)}</SelectValue>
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
  );
}
