import { useId } from 'react';
import { useTranslation } from 'react-i18next';

import { MatchOpSchema, type MatchOp } from '@decksmith/schema/card/search';
import { ToggleGroup, ToggleGroupItem } from '@decksmith/web-ui';

/**
 * The any/all operator of a filter whose values a card can hold several of (keyword, card type): a
 * compact one-of choice in the field's label row, so the field reads like a sentence ("Keyword ·
 * Any | All"), at the same place on desktop and in the phone sheet (design-rules.md). It can be set
 * at any time and acts from the second value. On `ToggleGroup` with `fill`: pressing the chosen
 * item again keeps it, and the pressed state slides between the two.
 *
 * @param op - The chosen operator, or undefined for the filter's default.
 * @param defaultOp - What an undefined `op` means for this filter (keywords: or; card type: and).
 * @param onOpChange - Called with the operator picked.
 * @param label - The group's accessible name, naming its field ("Keyword match").
 * @param description - Says what "Any | All" choose between, for a screen reader.
 */
export function MatchOpControl({
  op,
  defaultOp,
  onOpChange,
  label,
  description,
}: {
  op: MatchOp | undefined;
  defaultOp: MatchOp;
  onOpChange: (op: MatchOp) => void;
  label: string;
  description: string;
}) {
  const { t } = useTranslation('common');
  const descriptionId = useId();
  return (
    <div className="w-40 shrink-0">
      <span id={descriptionId} className="sr-only">
        {description}
      </span>
      <ToggleGroup
        fill
        variant="secondary"
        spacing={0}
        size="xs"
        aria-label={label}
        aria-describedby={descriptionId}
        value={[op ?? defaultOp]}
        onValueChange={(values) => {
          const next = MatchOpSchema.safeParse(values.at(0));
          if (next.success) {
            onOpChange(next.data);
          }
        }}
      >
        <ToggleGroupItem value={MatchOpSchema.enum.or}>{t('cardBrowser.matchAny')}</ToggleGroupItem>
        <ToggleGroupItem value={MatchOpSchema.enum.and}>
          {t('cardBrowser.matchAll')}
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}
