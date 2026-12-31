import { useId, useMemo } from 'react';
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
import { filterChangeHandlers } from './filter-change-handlers/filter-change-handlers';

/** The one empty list for an optional multiple choice with nothing selected (stable identity). */
const NONE: never[] = [];

/**
 * The control that edits one filter criterion — the same in the filter panel
 * ({@link CardFilterControls}) and in the editor a filter chip opens, so a criterion is edited
 * with one component wherever it is.
 *
 * Purely presentational; the caller owns the URL and resets page to 1 on change.
 *
 * @param criterion - Which criterion to render.
 * @param filters - The active filter state.
 * @param onFiltersChange - Called with the fields that changed (a patch), never the whole state.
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
  onFiltersChange: (patch: Partial<CardFilters>) => void;
  sets: CardSet[];
  keywords: string[];
  wide: boolean;
}) {
  const { t } = useTranslation('common');
  const { colors, identity, rarities } = filters;
  // Stable handlers: with a stable `onFiltersChange`, a control whose value did not change skips
  // the render another filter caused.
  const change = useMemo(() => filterChangeHandlers(onFiltersChange), [onFiltersChange]);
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
          <CardColorToggles colors={colors} onColorsChange={change.colors} labelId={legendId} />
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
            onIdentityChange={change.identity}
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
          onChange={change.mana}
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
            onRaritiesChange={change.rarities}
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
            formats={filters.formats ?? NONE}
            onFormatsChange={change.formats}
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
            onChange={change.sets}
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
            finishes={filters.finishes ?? NONE}
            onFinishesChange={change.finishes}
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
          terms={filters.cardType ?? NONE}
          onTermsChange={change.cardType}
          op={filters.cardTypeOp}
          onOpChange={change.cardTypeOp}
          wide={wide}
        />
      );
    }
    case 'oracle': {
      return <CardOracleField oracle={filters.oracle} onOracleChange={change.oracle} wide={wide} />;
    }
    case 'keyword': {
      return (
        <CardKeywordPicker
          value={filters.keywords ?? NONE}
          op={filters.keywordsOp}
          keywords={keywords}
          // `filtersToSearchPatch` canonicalises the operator at the URL boundary (`or` never
          // written), so the handlers just set their value.
          onChange={change.keywords}
          onOpChange={change.keywordsOp}
          wide={wide}
          id={keywordFieldId}
        />
      );
    }
  }
}
