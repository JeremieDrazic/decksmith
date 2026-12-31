import { Search, X } from 'lucide-react';
import { memo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { IconButton, InputGroupAddon, InputGroupInput } from '@decksmith/web-ui';

/**
 * The text-search portion of the browse field, rendered inside the shared `InputGroup`
 * (so it must be a child of one). Commits the query on Enter rather than on every
 * keystroke: slice 1 has no debounce and no live suggestions (those arrive with the
 * advanced-search slice), so a plain commit keeps the URL writes intentional and needs
 * no timer/effect. The clear button — and Escape — reset and commit an empty query.
 *
 * The draft is local state. When the committed query changes elsewhere (back/forward,
 * a reset), it is re-synced during render via the stored-previous-value pattern — the
 * input stays mounted (no `key` remount), so keyboard focus survives a commit and a
 * clear. The clear button therefore returns focus to the input explicitly.
 *
 * @param value - The committed query currently in the URL.
 * @param onSearch - Commits a new query (trimmed; empty string browses all).
 */
export const CardSearchField = memo(function CardSearchField({
  value,
  onSearch,
}: {
  value: string;
  onSearch: (query: string) => void;
}) {
  const { t } = useTranslation('common');
  const inputRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState(value);
  const [committed, setCommitted] = useState(value);

  // Re-sync the draft to a new committed value during render (React's prop-into-state
  // pattern), so an external change resets the field without a prop-syncing effect and
  // without remounting it.
  if (value !== committed) {
    setCommitted(value);
    setDraft(value);
  }

  const clear = (): void => {
    setDraft('');
    onSearch('');
    // The input stays mounted, so focus lands back on the now-empty field instead of
    // being dropped to <body> when the clear button unmounts.
    inputRef.current?.focus();
  };

  return (
    <div className="flex min-h-11 min-w-0 flex-1 items-center md:min-h-0">
      <InputGroupAddon>
        <Search aria-hidden="true" />
      </InputGroupAddon>
      <InputGroupInput
        ref={inputRef}
        type="search"
        enterKeyHint="search"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            onSearch(draft.trim());
          }
          if (event.key === 'Escape' && draft !== '') {
            // `type="search"` lets the browser clear the field natively on Escape, but
            // that never commits — the field would look empty while results stay filtered.
            // Take it over so Escape clears *and* commits, the same path as the clear button
            // (the focus call is a harmless no-op here, as the input already has focus).
            event.preventDefault();
            clear();
          }
        }}
        // Hide the native WebKit clear affordance: the field has its own clear button.
        className="min-w-0 flex-1 placeholder:text-text-muted md:h-8 [&::-webkit-search-cancel-button]:appearance-none"
        aria-label={t('cardBrowser.search')}
        placeholder={t('cardBrowser.searchPlaceholder')}
      />
      {draft === '' ? null : (
        <InputGroupAddon align="inline-end" className="py-0">
          {/* As tall as the row (32px, a 44px touch floor on a phone), so it never grows it. */}
          <IconButton
            size="sm"
            touch
            icon={<X />}
            aria-label={t('cardBrowser.clearSearch')}
            onClick={clear}
          />
        </InputGroupAddon>
      )}
    </div>
  );
});
