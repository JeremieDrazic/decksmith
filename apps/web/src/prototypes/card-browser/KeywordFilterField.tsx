import { useId, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Button,
  Field,
  FieldLabel,
  InputGroup,
  InputGroupInput,
  Tag,
  useMediaQuery,
  BREAKPOINTS,
} from '@decksmith/web-ui';

const OPTIONS = {
  cardType: ['Creature', 'Instant', 'Sorcery', 'Artifact', 'Enchantment', 'Land'],
  oracle: ['Flying', 'Draw', 'Destroy', 'Search your library', 'Landfall'],
} as const;

/** Local text criteria encode committed terms and the current draft with a pipe separator. */
export function KeywordFilterField({
  kind,
  value,
  onChange,
}: {
  kind: keyof typeof OPTIONS;
  value: string;
  onChange: (value: string) => void;
}) {
  const { t } = useTranslation('common');
  const id = useId();
  const wide = useMediaQuery(BREAKPOINTS.md);
  const inputRef = useRef<HTMLInputElement>(null);
  const parts = value.split(' | ');
  const draft = parts.at(-1) ?? '';
  const terms = parts.slice(0, -1).filter(Boolean);
  function label(term: string) {
    return t(`cardBrowser.keywordLabels.${term}` as 'cardBrowser.keywordLabels.Flying', {
      defaultValue: term,
    });
  }
  function commit(term: string) {
    const next = [...new Set([...terms, term.trim()].filter(Boolean))];
    onChange([...next, ''].join(' | '));
    inputRef.current?.focus();
  }
  return (
    <Field className="gap-1.5">
      <FieldLabel variant="body" htmlFor={id}>
        {t(`cardBrowser.criteria.${kind}`)}
      </FieldLabel>
      <InputGroup
        controlSize={wide ? 'sm' : 'lg'}
        className="h-auto min-h-11 flex-wrap gap-1 p-1 md:min-h-8"
      >
        {terms.map((term) => (
          <Tag
            key={term}
            tone="accent"
            size="sm"
            className="max-w-full h-8 gap-2 text-xs md:h-6 md:text-[10px] [&_button]:grid [&_button]:size-7 [&_button]:place-items-center md:[&_button]:size-5"
            onDismiss={() => {
              onChange([...terms.filter((item) => item !== term), draft].join(' | '));
              inputRef.current?.focus();
            }}
            dismissLabel={t('cardBrowser.removeKeyword', { keyword: label(term) })}
          >
            <span className="truncate">{label(term)}</span>
          </Tag>
        ))}
        <InputGroupInput
          id={id}
          ref={inputRef}
          controlSize={wide ? 'sm' : 'lg'}
          value={draft}
          className="h-8 min-w-20 flex-1 px-2 md:h-6"
          placeholder={t('cardBrowser.keywordPlaceholder')}
          onChange={(event) => onChange([...terms, event.target.value].join(' | '))}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === 'Enter' && draft.trim()) {
              event.preventDefault();
              commit(draft);
            }
            if (event.key === 'Backspace' && !draft && terms.length > 0) {
              event.preventDefault();
              onChange([...terms.slice(0, -1), ''].join(' | '));
            }
          }}
        />
      </InputGroup>
      <div
        role="group"
        aria-label={t('cardBrowser.keywordSuggestions', {
          field: t(`cardBrowser.criteria.${kind}`),
        })}
        className="flex flex-wrap gap-1"
      >
        {OPTIONS[kind]
          .filter((term) => !terms.includes(term))
          .map((term) => (
            <Button
              key={term}
              size="sm"
              variant="ghost"
              className="min-h-11 rounded-badge bg-surface px-2 text-sm md:text-xs md:min-h-7 md:h-7"
              onClick={() => commit(term)}
            >
              {label(term)}
            </Button>
          ))}
      </div>
    </Field>
  );
}
