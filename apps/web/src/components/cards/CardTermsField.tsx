import { useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Button,
  CONTROL_MIN_HEIGHT,
  Field,
  FieldLabel,
  InputGroup,
  InputGroupInput,
  Tag,
} from '@decksmith/web-ui';

import { filterControlSize } from './filter-control-size';

/**
 * Common suggestions offered as one-click buttons, per field. Presentational only. Only
 * `cardType` remains: oracle text is a single free-text input ({@link CardOracleField}), not
 * an enumerable term list, so it has no chips or suggestions.
 */
const SUGGESTIONS = {
  cardType: ['Creature', 'Instant', 'Sorcery', 'Artifact', 'Enchantment', 'Land'],
} as const;

/** Whether `term` is already present (case-insensitive), matching the commit dedupe. */
function hasTerm(terms: string[], term: string): boolean {
  return terms.some((existing) => existing.toLowerCase() === term.toLowerCase());
}

/**
 * A multi-term card-type filter: the committed terms show as removable tags inside the
 * input, a draft is typed in the trailing input and committed with Enter (or a suggestion
 * button), and Backspace on an empty draft removes the last term. Each term is a
 * case-insensitive substring the server ANDs against the type line — so two terms narrow,
 * they do not widen.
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
 * @param wide - The seeded viewport shape (from the route), so the control never flashes
 *   the mobile size on a desktop reload.
 */
export function CardTermsField({
  kind,
  terms,
  onTermsChange,
  wide,
}: {
  kind: keyof typeof SUGGESTIONS;
  terms: string[];
  onTermsChange: (terms: string[]) => void;
  wide?: boolean;
}) {
  const { t } = useTranslation('common');
  const controlSize = filterControlSize(wide ?? false);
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
      <FieldLabel variant="body" htmlFor={id}>
        {t(`cardBrowser.criteria.${kind}`)}
      </FieldLabel>
      <InputGroup
        controlSize={controlSize}
        // py-0.5 (not p-1): the group is border-box, so chip/input height + vertical padding +
        // the 1px border must stay under the CONTROL_MIN_HEIGHT floor, or the field drifts
        // off-scale (28 + 8 + 2 = 38 > 36). 28 + 4 + 2 = 34 keeps the 36 floor.
        className={`h-auto flex-wrap gap-1 px-1 py-0.5 ${CONTROL_MIN_HEIGHT[controlSize]}`}
      >
        {terms.map((term) => (
          <Tag
            key={term}
            tone="accent"
            size="sm"
            className="h-7 max-w-full gap-1 text-xs [&_button]:grid [&_button]:size-6 [&_button]:place-items-center"
            onDismiss={() => removeTerm(term)}
            dismissLabel={t('cardBrowser.removeKeyword', { keyword: label(term) })}
          >
            <span className="truncate">{label(term)}</span>
          </Tag>
        ))}
        <InputGroupInput
          id={id}
          ref={inputRef}
          controlSize={controlSize}
          value={draft}
          aria-describedby={descriptionId}
          className="h-7 min-w-20 flex-1 px-2"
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
      <div
        role="group"
        aria-label={t('cardBrowser.keywordSuggestions', {
          field: t(`cardBrowser.criteria.${kind}`),
        })}
        className="flex flex-wrap gap-1"
      >
        {SUGGESTIONS[kind]
          .filter((term) => !hasTerm(terms, term))
          .map((term) => (
            <Button
              key={term}
              size="sm"
              variant="ghost"
              className="h-7 min-h-11 rounded-badge bg-surface px-2 text-sm md:h-7 md:min-h-7 md:text-xs"
              onClick={() => commit(term)}
            >
              {label(term)}
            </Button>
          ))}
      </div>
    </Field>
  );
}
