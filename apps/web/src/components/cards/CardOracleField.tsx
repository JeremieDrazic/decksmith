import { X } from 'lucide-react';
import { memo, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Field,
  FieldLabel,
  IconButton,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  useDebouncedCallback,
} from '@decksmith/web-ui';

import { filterControlSize } from './filter-control-size';

/** The quiet window before a typed oracle query applies — long enough to not fire per keystroke. */
const APPLY_DELAY_MS = 300;

/**
 * Oracle-text filter: a single free-text input. The committed value is one case-insensitive
 * substring the server matches against the card's (English) rules text — the whole phrase,
 * not split into terms. Unlike the card-type field it has no chips and no suggestions:
 * oracle text is open-ended, not an enumerable vocabulary, so there is nothing to offer as
 * chips (structured abilities belong to a keyword filter, not free oracle text).
 *
 * Applies **live** as you type, debounced ({@link APPLY_DELAY_MS}), so it behaves like the
 * other (instant) filters in the panel rather than needing an explicit Enter — one request
 * per quiet window, not per keystroke. Enter still applies immediately; the clear button and
 * Escape reset it (and cancel any pending debounced apply, so a stale value cannot re-appear).
 * The draft is local state (a value being typed is not shareable, so it never touches the URL
 * until committed) and is re-synced to an external change (back / forward, a reset) during
 * render via the stored-previous-value pattern, so the field stays mounted and keeps focus.
 *
 * Presentational; the caller owns the URL and resets page to 1 on change.
 *
 * @param oracle - The committed oracle query in the URL (undefined = no filter).
 * @param onOracleChange - Commits the next query, trimmed; `''` clears it (the caller maps
 *   the empty string back to "no filter"), matching {@link CardSearchField}.
 * @param wide - The seeded viewport shape (from the route), so the control never flashes the
 *   mobile size on a desktop reload.
 */
export const CardOracleField = memo(function CardOracleField({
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

  const commitDebounced = useDebouncedCallback(
    (next: string) => onOracleChange(next.trim()),
    APPLY_DELAY_MS
  );

  const change = (next: string): void => {
    setDraft(next);
    commitDebounced(next);
  };

  const commitNow = (next: string): void => {
    // Enter applies without waiting for the quiet window; the pending debounce then fires the
    // same value harmlessly (idempotent — the caller navigates to the same search).
    onOracleChange(next.trim());
  };

  const clear = (): void => {
    setDraft('');
    onOracleChange('');
    // Overwrite any pending debounced apply with '' so a just-typed value cannot re-appear
    // after the field is cleared.
    commitDebounced('');
    // The input stays mounted, so focus lands back on the now-empty field.
    inputRef.current?.focus();
  };

  return (
    <Field className="gap-1.5">
      <FieldLabel htmlFor={id}>{t('cardBrowser.criteria.oracle')}</FieldLabel>
      <InputGroup controlSize={filterControlSize(wide ?? false)}>
        <InputGroupInput
          id={id}
          ref={inputRef}
          type="search"
          enterKeyHint="search"
          value={draft}
          placeholder={t('cardBrowser.oraclePlaceholder')}
          className="min-w-0 flex-1 placeholder:text-text-muted [&::-webkit-search-cancel-button]:appearance-none"
          onChange={(event) => change(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              commitNow(draft);
            }
            if (event.key === 'Escape' && draft !== '') {
              event.preventDefault();
              clear();
            }
          }}
        />
        {draft === '' ? null : (
          <InputGroupAddon align="inline-end" className="py-0">
            {/* No taller than the smallest field (32px), so it never grows it. */}
            <IconButton
              size="sm"
              touch
              icon={<X />}
              aria-label={t('cardBrowser.clearOracle')}
              onClick={clear}
            />
          </InputGroupAddon>
        )}
      </InputGroup>
    </Field>
  );
});
