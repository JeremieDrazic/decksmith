import { X } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Field,
  FieldLabel,
  IconButton,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@decksmith/web-ui';

import { filterControlSize } from './filter-control-size';

/**
 * Oracle-text filter: a single free-text input. The committed value is one case-insensitive
 * substring the server matches against the card's (English) rules text — the whole phrase,
 * not split into terms. Unlike the card-type field it has no chips and no suggestions:
 * oracle text is open-ended, not an enumerable vocabulary, so there is nothing to offer as
 * chips (structured abilities belong to a keyword filter, not free oracle text).
 *
 * Commits on Enter (like the main search — intentional URL writes, no debounce/timer); the
 * clear button and Escape reset it. The draft is local state (a value being typed is not
 * shareable, so it never touches the URL) and is re-synced to an external change (back /
 * forward, a reset) during render via the stored-previous-value pattern, so the field stays
 * mounted and keeps focus.
 *
 * Presentational; the caller owns the URL and resets page to 1 on change.
 *
 * @param oracle - The committed oracle query in the URL (undefined = no filter).
 * @param onOracleChange - Commits the next query, trimmed; `''` clears it (the caller maps
 *   the empty string back to "no filter"), matching {@link CardSearchField}.
 * @param wide - The seeded viewport shape (from the route), so the control never flashes the
 *   mobile size on a desktop reload.
 */
export function CardOracleField({
  oracle,
  onOracleChange,
  wide,
}: {
  oracle: string | undefined;
  onOracleChange: (oracle: string) => void;
  wide?: boolean;
}) {
  const { t } = useTranslation('common');
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const committed = oracle ?? '';
  const [draft, setDraft] = useState(committed);
  const [previous, setPrevious] = useState(committed);

  if (committed !== previous) {
    setPrevious(committed);
    setDraft(committed);
  }

  const commit = (next: string): void => {
    onOracleChange(next.trim());
  };

  const clear = (): void => {
    setDraft('');
    onOracleChange('');
    // The input stays mounted, so focus lands back on the now-empty field.
    inputRef.current?.focus();
  };

  return (
    <Field className="gap-1.5">
      <FieldLabel variant="body" htmlFor={id}>
        {t('cardBrowser.criteria.oracle')}
      </FieldLabel>
      <InputGroup controlSize={filterControlSize(wide ?? false)}>
        <InputGroupInput
          id={id}
          ref={inputRef}
          type="search"
          enterKeyHint="search"
          value={draft}
          placeholder={t('cardBrowser.oraclePlaceholder')}
          className="min-w-0 flex-1 placeholder:text-text-muted [&::-webkit-search-cancel-button]:appearance-none"
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              commit(draft);
            }
            if (event.key === 'Escape' && draft !== '') {
              event.preventDefault();
              clear();
            }
          }}
        />
        {draft === '' ? null : (
          <InputGroupAddon align="inline-end" className="py-0">
            <IconButton icon={<X />} aria-label={t('cardBrowser.clearOracle')} onClick={clear} />
          </InputGroupAddon>
        )}
      </InputGroup>
    </Field>
  );
}
