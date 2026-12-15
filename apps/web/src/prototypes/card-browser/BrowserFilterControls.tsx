import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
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
  FieldDescription,
} from '@decksmith/web-ui';
import { ColorSchema, RaritySchema } from '@decksmith/schema/primitives/enums';
import type { BrowserFilters } from './card-browser.types';
import { BrowserAdvancedFilters } from './BrowserAdvancedFilters';
import { BrowserManaFilter } from './BrowserManaFilter';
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
  const { t } = useTranslation('common');
  const wide = useMediaQuery(BREAKPOINTS.md);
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
      {advanced ? <BrowserManaFilter filters={filters} onChange={onChange} /> : null}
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
        <BrowserAdvancedFilters
          filters={filters}
          onChange={onChange}
          priceRangeInvalid={priceRangeInvalid}
        />
      ) : null}
    </div>
  );
}
