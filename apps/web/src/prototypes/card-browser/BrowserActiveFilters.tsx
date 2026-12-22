import { Button, ManaSymbol, Tag } from '@decksmith/web-ui';
import type { BrowserFilters } from './card-browser.types';
import type { BrowserBindings } from './use-browser-controller/use-browser-controller';
import { MANA_CHIP } from './mana-chip';
/** Renders removable filter chips without changing the shared search criteria. */
export function BrowserActiveFilters({ model }: { model: BrowserBindings }) {
  const { t, filters, setFilters, wide, activeFilters, unfiltered } = model;
  return (
    <>
      {' '}
      {wide && activeFilters ? (
        <div className="mt-2 flex w-full flex-wrap items-center gap-2 border-t border-border-subtle pt-2">
          {filters.colors.map((color) => (
            <Tag
              key={color}
              tone="default"
              onDismiss={() =>
                setFilters({
                  ...filters,
                  colors: filters.colors.filter((value) => value !== color),
                })
              }
              dismissLabel={t('cardBrowser.removeFilter', {
                filter: t(`cardBrowser.colors.${color}` as 'cardBrowser.colors.G'),
              })}
              className={`h-7 gap-1.5 pl-2 [&_button]:grid [&_button]:size-6 [&_button]:place-items-center ${MANA_CHIP[color] ?? MANA_CHIP['C'] ?? ''}`}
            >
              <span aria-hidden="true" className="flex items-center">
                <ManaSymbol symbol={color} size="sm" />
              </span>
              {t(`cardBrowser.colors.${color}` as 'cardBrowser.colors.G')}
            </Tag>
          ))}
          {filters.rarity ? (
            <Tag
              tone="accent"
              onDismiss={() => setFilters({ ...filters, rarity: '' })}
              dismissLabel={t('cardBrowser.removeFilter', {
                filter: t(
                  `cardBrowser.rarities.${filters.rarity}` as 'cardBrowser.rarities.common'
                ),
              })}
              className="h-7 gap-1.5 pl-2 [&_button]:grid [&_button]:size-6 [&_button]:place-items-center"
            >
              {t(`cardBrowser.rarities.${filters.rarity}` as 'cardBrowser.rarities.common')}
            </Tag>
          ) : null}
          {filters.manaValue ? (
            <Tag
              tone="accent"
              onDismiss={() => setFilters({ ...filters, manaValue: '' })}
              dismissLabel={t('cardBrowser.removeFilter', {
                filter: t('cardBrowser.manaComparison', {
                  operator: { eq: '=', gte: '≥', lte: '≤' }[filters.manaOperator],
                  value: filters.manaValue,
                }),
              })}
              className="h-7 gap-1.5 pl-2 [&_button]:grid [&_button]:size-6 [&_button]:place-items-center"
            >
              {t('cardBrowser.manaComparison', {
                operator: { eq: '=', gte: '≥', lte: '≤' }[filters.manaOperator],
                value: filters.manaValue,
              })}
            </Tag>
          ) : null}
          {Object.entries(filters.criteria ?? {})
            .filter(([, value]) => value.trim())
            .map(([key, value]) => {
              const label = t(
                `cardBrowser.criteria.${key as keyof NonNullable<BrowserFilters['criteria']>}`
              );
              return (
                <Tag
                  key={key}
                  tone="accent"
                  onDismiss={() =>
                    setFilters({ ...filters, criteria: { ...filters.criteria, [key]: '' } })
                  }
                  dismissLabel={t('cardBrowser.removeFilter', { filter: label })}
                  className="max-w-full [&_button]:shrink-0"
                >
                  <span className="min-w-0 truncate">
                    {label} ·{' '}
                    {key === 'identity'
                      ? value
                          .split(',')
                          .map((color) =>
                            t(`cardBrowser.colors.${color}` as 'cardBrowser.colors.G')
                          )
                          .join(', ')
                      : key === 'finish'
                        ? t(`cardBrowser.finishes.${value}` as 'cardBrowser.finishes.foil')
                        : value
                            .replace('gte:', '≥ ')
                            .replace('lte:', '≤ ')
                            .replace('eq:', '= ')
                            .split(' | ')
                            .filter(Boolean)
                            .map((term) =>
                              key === 'cardType' || key === 'oracle'
                                ? t(
                                    `cardBrowser.keywordLabels.${term}` as 'cardBrowser.keywordLabels.Flying',
                                    { defaultValue: term }
                                  )
                                : term
                            )
                            .join(' + ')}
                  </span>
                </Tag>
              );
            })}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setFilters(unfiltered)}
            className="min-h-8 md:min-h-0"
          >
            {t('cardBrowser.reset')}
          </Button>
        </div>
      ) : null}
    </>
  );
}
