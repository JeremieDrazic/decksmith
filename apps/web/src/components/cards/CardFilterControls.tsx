import { useId } from 'react';
import { useTranslation } from 'react-i18next';

import { SheetStack, SheetStackRoot, Text } from '@decksmith/web-ui';

import type { CardSet } from '@decksmith/schema/card/sets';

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
 * The full filter panel for the browse page (the "Filters" drawer body), mirroring the
 * reviewed reference (`BrowserFilterControls`): the colour toggles and the rarity picker
 * stacked, each under a visible label, with help text for the multi-select colours. The
 * two groups are also used on their own on wide viewports — the colours in a popover,
 * the rarity inline — so they live in {@link CardColorToggles} and {@link CardRarityPicker};
 * this panel only composes them, plus the colour-identity, mana-value, format,
 * set/edition, finish, card-type, oracle-text and keyword filters. The remaining advanced
 * criteria (power/toughness/loyalty stats, price) are later slices.
 *
 * Purely presentational; the caller owns the URL and resets page to 1 on change.
 *
 * @param filters - The active filter state (colours, rarity, …).
 * @param onFiltersChange - Called with the next filter state.
 * @param sets - The set list for the edition picker (server data the route fetches).
 * @param keywords - The keyword vocabulary for the keyword picker (server data the route fetches).
 * @param wide - The seeded viewport shape (from the route), not a local media query, so
 *   the rarity control never flashes the mobile shape on a desktop reload.
 */
export function CardFilterControls({
  filters,
  onFiltersChange,
  sets,
  keywords,
  wide,
}: {
  filters: CardFilters;
  onFiltersChange: (filters: CardFilters) => void;
  sets: CardSet[];
  keywords: string[];
  wide: boolean;
}) {
  const { t } = useTranslation('common');
  const { colors, identity, rarity } = filters;
  // Associate each visible heading with its Select so the accessible name is "<label>,
  // <value>" without an sr-only duplicate of the heading.
  const rarityLabelId = useId();
  const formatFieldId = useId();
  const editionFieldId = useId();
  const keywordFieldId = useId();
  // The identity help carries the colourless-exclusivity rule, so it is wired to the
  // group (aria-describedby), not left as mere adjacent text.
  const identityHelpId = useId();

  const controls = (
    <div className="grid gap-5">
      <div>
        <Text as="p" size="sm" weight="medium" className="mb-2">
          {t('cardBrowser.colorsLabel')}
        </Text>
        <CardColorToggles
          colors={colors}
          onColorsChange={(next) => onFiltersChange({ ...filters, colors: next })}
        />
        <Text as="p" size="xs" tone="muted" className="mt-1 leading-snug">
          {t('cardBrowser.colorsHelp')}
        </Text>
      </div>
      <div>
        <Text as="p" size="sm" weight="medium" className="mb-2">
          {t('cardBrowser.criteria.identity')}
        </Text>
        <CardIdentityToggles
          identity={identity}
          onIdentityChange={(next) => onFiltersChange({ ...filters, identity: next })}
          describedBy={identityHelpId}
        />
        <Text as="p" id={identityHelpId} size="xs" tone="muted" className="mt-1 leading-snug">
          {t('cardBrowser.identityHelp')}
        </Text>
      </div>
      <CardManaValueFilter
        cmcMin={filters.cmcMin}
        cmcMax={filters.cmcMax}
        onChange={(range) =>
          onFiltersChange({ ...filters, cmcMin: range.cmcMin, cmcMax: range.cmcMax })
        }
        wide={wide}
      />
      <div>
        <Text as="p" id={rarityLabelId} size="sm" weight="medium" className="mb-2">
          {t('cardBrowser.rarity')}
        </Text>
        <CardRarityPicker
          rarity={rarity}
          onRarityChange={(next) => onFiltersChange({ ...filters, rarity: next })}
          wide={wide}
          labelId={rarityLabelId}
        />
      </div>
      <div>
        {/* On wide viewports SearchableSelect names its own trigger via `label` (aria-label), so
            this heading is the visible counterpart; on mobile the picker is a self-labelling
            SheetStackRow, so the heading would double it. */}
        {wide ? (
          <Text as="p" size="sm" weight="medium" className="mb-2">
            {t('cardBrowser.format')}
          </Text>
        ) : null}
        <CardFormatPicker
          format={filters.format}
          onFormatChange={(next) => onFiltersChange({ ...filters, format: next })}
          wide={wide}
          id={formatFieldId}
        />
      </div>
      <div>
        {/* On wide viewports SearchableMultiSelect names its own trigger via `label` (aria-label), so
            this heading is the visible counterpart; on mobile the picker is a self-labelling
            SheetStackRow, so the heading would double it. */}
        {wide ? (
          <Text as="p" size="sm" weight="medium" className="mb-2">
            {t('cardBrowser.criteria.edition')}
          </Text>
        ) : null}
        <CardSetPicker
          value={filters.sets}
          onChange={(next) => onFiltersChange({ ...filters, sets: next })}
          sets={sets}
          wide={wide}
          id={editionFieldId}
        />
      </div>
      <div>
        <Text as="p" size="sm" weight="medium" className="mb-2">
          {t('cardBrowser.criteria.finish')}
        </Text>
        <CardFinishPicker
          finish={filters.finish}
          onFinishChange={(next) => onFiltersChange({ ...filters, finish: next })}
          wide={wide}
        />
      </div>
      <CardTermsField
        kind="cardType"
        terms={filters.cardType ?? []}
        onTermsChange={(next) => onFiltersChange({ ...filters, cardType: next })}
        wide={wide}
      />
      <CardOracleField
        oracle={filters.oracle}
        onOracleChange={(next) =>
          onFiltersChange({ ...filters, oracle: next === '' ? undefined : next })
        }
        wide={wide}
      />
      <div>
        {/* On wide viewports SearchableMultiSelect names its own trigger via `label` (aria-label), so
            this heading is the visible counterpart; on mobile the picker is a self-labelling
            SheetStackRow, so the heading would double it. */}
        {wide ? (
          <Text as="p" size="sm" weight="medium" className="mb-2">
            {t('cardBrowser.criteria.keyword')}
          </Text>
        ) : null}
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
      </div>
    </div>
  );

  // On mobile, a selector too large for an inline toggle group (format, …) opens a sub-page that
  // replaces the sheet's content rather than stacking a popover over it (#208); the SheetStack owns
  // that navigation. On wide viewports the controls render as-is, with their popovers.
  return wide ? (
    controls
  ) : (
    <SheetStack rootTitle={t('cardBrowser.filters')}>
      <SheetStackRoot>{controls}</SheetStackRoot>
    </SheetStack>
  );
}
