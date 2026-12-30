import { useId } from 'react';
import { useTranslation } from 'react-i18next';

import { FieldLegend, FieldSet, Text } from '@decksmith/web-ui';

import type { CardSet } from '@decksmith/schema/card/sets';

import type { CardFilterCriterion } from './card-filter-criterion.types';
import type { CardFilters } from './card-filters.types';
import { CardColorToggles } from './CardColorToggles';
import { CardFinishPicker } from './CardFinishPicker';
import { CardIdentityToggles } from './CardIdentityToggles';
import { CardFormatPicker } from './CardFormatPicker';
import { CardKeywordPicker } from './CardKeywordPicker';
import { CardManaValueFilter } from './CardManaValueFilter';
import { CardOracleField } from './CardOracleField';
import { CardRarityPicker } from './CardRarityPicker';
import { CardSetPicker } from './CardSetPicker';
import { CardTermsField } from './CardTermsField';

/**
 * The control that edits one filter criterion — the same in the filter panel
 * ({@link CardFilterControls}) and in the editor a filter chip opens, so a criterion is edited
 * with one component wherever it is.
 *
 * Purely presentational; the caller owns the URL and resets page to 1 on change.
 *
 * @param criterion - Which criterion to render.
 * @param filters - The active filter state.
 * @param onFiltersChange - Called with the next filter state.
 * @param sets - The set list for the edition picker (server data the route fetches).
 * @param keywords - The keyword vocabulary for the keyword picker (server data the route fetches).
 * @param wide - The seeded viewport shape (from the route), not a local media query.
 */
export function CardFilterControl({
  criterion,
  filters,
  onFiltersChange,
  sets,
  keywords,
  wide,
}: {
  criterion: CardFilterCriterion;
  filters: CardFilters;
  onFiltersChange: (filters: CardFilters) => void;
  sets: CardSet[];
  keywords: string[];
  wide: boolean;
}) {
  const { t } = useTranslation('common');
  const { colors, identity, rarities } = filters;
  // Associate each visible heading with its control so the accessible name is "<label>,
  // <value>" without an sr-only duplicate of the heading.
  // Every toggle group is named by its legend (aria-labelledby), one way for every field (#204).
  const legendId = useId();
  const rarityLabelId = useId();
  const formatFieldId = useId();
  const editionFieldId = useId();
  const keywordFieldId = useId();
  // The identity help carries the colourless-exclusivity rule, so it is wired to the
  // group (aria-describedby), not left as mere adjacent text.
  const identityHelpId = useId();

  switch (criterion) {
    case 'color': {
      return (
        <FieldSet>
          <FieldLegend id={legendId}>{t('cardBrowser.colorsLabel')}</FieldLegend>
          <Text as="p" size="xs" tone="muted" className="leading-snug">
            {t('cardBrowser.colorsHelp')}
          </Text>
          <CardColorToggles
            colors={colors}
            onColorsChange={(next) => onFiltersChange({ ...filters, colors: next })}
            labelId={legendId}
          />
        </FieldSet>
      );
    }
    case 'identity': {
      return (
        <FieldSet>
          <FieldLegend id={legendId}>{t('cardBrowser.criteria.identity')}</FieldLegend>
          <Text as="p" id={identityHelpId} size="xs" tone="muted" className="leading-snug">
            {t('cardBrowser.identityHelp')}
          </Text>
          <CardIdentityToggles
            identity={identity}
            onIdentityChange={(next) => onFiltersChange({ ...filters, identity: next })}
            describedBy={identityHelpId}
            labelId={legendId}
          />
        </FieldSet>
      );
    }
    case 'mana': {
      return (
        <CardManaValueFilter
          cmcMin={filters.cmcMin}
          cmcMax={filters.cmcMax}
          onChange={(range) =>
            onFiltersChange({ ...filters, cmcMin: range.cmcMin, cmcMax: range.cmcMax })
          }
          wide={wide}
        />
      );
    }
    case 'rarity': {
      return (
        <FieldSet>
          <FieldLegend id={rarityLabelId}>{t('cardBrowser.rarity')}</FieldLegend>
          <CardRarityPicker
            rarities={rarities}
            onRaritiesChange={(next) => onFiltersChange({ ...filters, rarities: next })}
            wide={wide}
            labelId={rarityLabelId}
          />
        </FieldSet>
      );
    }
    case 'format': {
      return (
        <FieldSet>
          {/* On wide viewports SearchableMultiSelect names its own trigger via `label` (aria-label), so
              this heading is the visible counterpart; on mobile the picker is a self-labelling
              SheetStackRow, so the heading would double it. */}
          {wide ? <FieldLegend>{t('cardBrowser.format')}</FieldLegend> : null}
          <CardFormatPicker
            formats={filters.formats ?? []}
            onFormatsChange={(next) => onFiltersChange({ ...filters, formats: next })}
            wide={wide}
            id={formatFieldId}
          />
        </FieldSet>
      );
    }
    case 'edition': {
      return (
        <FieldSet>
          {/* On wide viewports SearchableMultiSelect names its own trigger via `label` (aria-label), so
              this heading is the visible counterpart; on mobile the picker is a self-labelling
              SheetStackRow, so the heading would double it. */}
          {wide ? <FieldLegend>{t('cardBrowser.criteria.edition')}</FieldLegend> : null}
          <CardSetPicker
            value={filters.sets}
            onChange={(next) => onFiltersChange({ ...filters, sets: next })}
            sets={sets}
            wide={wide}
            id={editionFieldId}
          />
        </FieldSet>
      );
    }
    case 'finish': {
      return (
        <FieldSet>
          <FieldLegend id={legendId}>{t('cardBrowser.criteria.finish')}</FieldLegend>
          <CardFinishPicker
            finishes={filters.finishes ?? []}
            onFinishesChange={(next) => onFiltersChange({ ...filters, finishes: next })}
            wide={wide}
            labelId={legendId}
          />
        </FieldSet>
      );
    }
    case 'cardType': {
      return (
        <CardTermsField
          kind="cardType"
          terms={filters.cardType ?? []}
          onTermsChange={(next) => onFiltersChange({ ...filters, cardType: next })}
          op={filters.cardTypeOp}
          onOpChange={(next) => onFiltersChange({ ...filters, cardTypeOp: next })}
          wide={wide}
        />
      );
    }
    case 'oracle': {
      return (
        <CardOracleField
          oracle={filters.oracle}
          onOracleChange={(next) =>
            onFiltersChange({ ...filters, oracle: next === '' ? undefined : next })
          }
          wide={wide}
        />
      );
    }
    case 'keyword': {
      return (
        <CardKeywordPicker
          value={filters.keywords ?? []}
          op={filters.keywordsOp}
          keywords={keywords}
          // `filtersToSearchPatch` canonicalises the operator at the URL boundary (dropped
          // below two keywords, `or` never written), so the handlers just set their value.
          onChange={(next) =>
            onFiltersChange({ ...filters, keywords: next.length > 0 ? next : undefined })
          }
          onOpChange={(next) => onFiltersChange({ ...filters, keywordsOp: next })}
          wide={wide}
          id={keywordFieldId}
        />
      );
    }
  }
}
