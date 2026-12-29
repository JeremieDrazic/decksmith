import { useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { MatchOpSchema, type MatchOp } from '@decksmith/schema/card/search';
import {
  CONTROL_MIN_HEIGHT,
  Field,
  FieldLabel,
  InputGroup,
  InputGroupInput,
  SuggestionChips,
  Tag,
} from '@decksmith/web-ui';

import { filterControlSize } from './filter-control-size';
import { MatchOpControl } from './MatchOpControl';

/**
 * Common suggestions offered as one-click buttons, per field. Presentational only. Only
 * `cardType` remains: oracle text is a single free-text input ({@link CardOracleField}), not
 * an enumerable term list, so it has no chips or suggestions.
 */
const SUGGESTIONS = {
  cardType: ['Creature', 'Instant', 'Sorcery', 'Artifact', 'Enchantment', 'Land'],
} as const;

/**
 * Per-size chip scale. The chips adapt **down** to the control's size rather than the
 * control growing to fit them — the tag, its remove button and the trailing input shrink per
 * size so a single row sits at the DS height (border-box: child height + vertical padding +
 * the 1px border stays under the {@link CONTROL_MIN_HEIGHT} floor). `lg` (mobile, touch) keeps
 * the 24px WCAG 2.5.8 remove target; `sm`/`md` (desktop, pointer) use a smaller one that fits
 * the shorter row. The `[&_button]:size-*` variant is a literal here on purpose — Tailwind
 * scans source text, so it cannot be built by interpolating the size onto the prefix.
 */
const TERM_SCALE = {
  sm: { pad: 'py-0.5', input: 'h-6', tag: 'h-6', remove: '[&_button]:size-5' },
  md: { pad: 'py-0.5', input: 'h-7', tag: 'h-7', remove: '[&_button]:size-6' },
  lg: { pad: 'py-1', input: 'h-8', tag: 'h-8', remove: '[&_button]:size-6' },
} as const;

/** Whether `term` is already present (case-insensitive), matching the commit dedupe. */
function hasTerm(terms: string[], term: string): boolean {
  return terms.some((existing) => existing.toLowerCase() === term.toLowerCase());
}

/**
 * A multi-term card-type filter: the committed terms show as removable tags inside the
 * input, a draft is typed in the trailing input and committed with Enter (or a suggestion
 * button), and Backspace on an empty draft removes the last term. Each term is a
 * case-insensitive substring of the type line; the terms combine per the any/all operator in the
 * field's label row — all of them by default (a type line accumulates its terms: "Legendary
 * Creature"), any of them on request.
 *
 * Presentational: the committed terms are the caller's (URL) state; the draft is local
 * (a value being typed is not shareable, so it never touches the URL). The caller owns
 * the URL and resets page to 1 on change.
 *
 * Accessibility: the input is described (aria-describedby) with the keyboard contract and
 * the already-applied terms — so a screen-reader user landing straight on the input knows
 * both how it works and what is active without tabbing the tags. A polite live region
 * announces every add / remove / rejected-duplicate, since those have no other cue.
 *
 * @param kind - Which field this is — selects the label and the suggestion list.
 * @param terms - The committed terms (the active filter).
 * @param onTermsChange - Called with the next committed terms.
 * @param op - The any/all operator, or undefined for the default (all).
 * @param onOpChange - Called with the operator picked.
 * @param wide - The seeded viewport shape (from the route), so the control never flashes
 *   the mobile size on a desktop reload.
 */
export function CardTermsField({
  kind,
  terms,
  onTermsChange,
  op,
  onOpChange,
  wide,
}: {
  kind: keyof typeof SUGGESTIONS;
  terms: string[];
  onTermsChange: (terms: string[]) => void;
  op: MatchOp | undefined;
  onOpChange: (op: MatchOp) => void;
  wide?: boolean;
}) {
  const { t } = useTranslation('common');
  const controlSize = filterControlSize(wide ?? false);
  const term = TERM_SCALE[controlSize];
  const id = useId();
  const descriptionId = useId();
  const [draft, setDraft] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  function label(term: string) {
    return t(`cardBrowser.keywordLabels.${term}` as 'cardBrowser.keywordLabels.Flying', {
      defaultValue: term,
    });
  }

  function commit(term: string) {
    const clean = term.trim();
    setDraft('');
    inputRef.current?.focus();
    if (clean === '') {
      return;
    }
    if (hasTerm(terms, clean)) {
      setAnnouncement(t('cardBrowser.termDuplicate', { term: label(clean) }));
      return;
    }
    onTermsChange([...terms, clean]);
    setAnnouncement(t('cardBrowser.termAdded', { term: label(clean) }));
  }

  function removeTerm(term: string) {
    onTermsChange(terms.filter((item) => item !== term));
    setAnnouncement(t('cardBrowser.termRemoved', { term: label(term) }));
    inputRef.current?.focus();
  }

  const description =
    terms.length > 0
      ? `${t('cardBrowser.termsHint')} ${t('cardBrowser.termsApplied', {
          terms: terms.map((term) => label(term)).join(', '),
        })}`
      : t('cardBrowser.termsHint');

  return (
    <Field className="gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <FieldLabel htmlFor={id}>{t(`cardBrowser.criteria.${kind}`)}</FieldLabel>
        <MatchOpControl
          op={op}
          defaultOp={MatchOpSchema.enum.and}
          onOpChange={onOpChange}
          label={t('cardBrowser.cardTypeMatch')}
          description={t('cardBrowser.cardTypeMatchDescription')}
        />
      </div>
      <InputGroup
        controlSize={controlSize}
        // The group is border-box: the tallest child + vertical padding + the 1px border stays
        // under the CONTROL_MIN_HEIGHT floor (see TERM_SCALE), so the field sits at its DS
        // height instead of drifting off-scale.
        className={`h-auto flex-wrap gap-1 px-1 ${term.pad} ${CONTROL_MIN_HEIGHT[controlSize]}`}
      >
        {terms.map((item) => (
          <Tag
            key={item}
            tone="accent"
            size="sm"
            className={`${term.tag} max-w-full gap-1 text-xs [&_button]:grid [&_button]:place-items-center ${term.remove}`}
            onDismiss={() => removeTerm(item)}
            dismissLabel={t('cardBrowser.removeKeyword', { keyword: label(item) })}
          >
            <span className="truncate">{label(item)}</span>
          </Tag>
        ))}
        <InputGroupInput
          id={id}
          ref={inputRef}
          controlSize={controlSize}
          value={draft}
          aria-describedby={descriptionId}
          className={`${term.input} min-w-20 flex-1 px-2`}
          placeholder={t('cardBrowser.keywordPlaceholder')}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) {
              return;
            }
            if (event.key === 'Enter' && draft.trim() !== '') {
              event.preventDefault();
              commit(draft);
            }
            if (event.key === 'Backspace' && draft === '' && terms.length > 0) {
              event.preventDefault();
              const last = terms.at(-1);
              if (last !== undefined) {
                removeTerm(last);
              }
            }
          }}
        />
      </InputGroup>
      <span id={descriptionId} className="sr-only">
        {description}
      </span>
      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
      <SuggestionChips
        label={t('cardBrowser.keywordSuggestions', { field: t(`cardBrowser.criteria.${kind}`) })}
        options={SUGGESTIONS[kind]
          .filter((term) => !hasTerm(terms, term))
          .map((term) => ({ value: term, label: label(term) }))}
        onPick={commit}
      />
    </Field>
  );
}
