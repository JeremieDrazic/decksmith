import { Search, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { IconButton, InputGroupAddon, InputGroupInput } from '@decksmith/web-ui';

/**
 * The text-search portion of the browse field, rendered inside the shared `InputGroup`
 * (so it must be a child of one). Commits the query on Enter rather than on every
 * keystroke: slice 1 has no debounce and no live suggestions (those arrive with the
 * advanced-search slice), so a plain commit keeps the URL writes intentional and needs
 * no timer/effect. The clear button — and Escape — reset and commit an empty query.
 *
 * The draft is local state seeded from `value`; the bar remounts this field via `key`
 * when the committed query changes elsewhere, so no prop-into-state effect is needed.
 *
 * @param value - The committed query currently in the URL.
 * @param onSearch - Commits a new query (trimmed; empty string browses all).
 */
export function CardSearchField({
  value,
  onSearch,
}: {
  value: string;
  onSearch: (query: string) => void;
}) {
  const { t } = useTranslation('common');
  const [draft, setDraft] = useState(value);

  return (
    <div className="flex min-h-11 min-w-0 flex-1 items-center md:min-h-0">
      <InputGroupAddon>
        <Search aria-hidden="true" />
      </InputGroupAddon>
      <InputGroupInput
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
            // Take it over so Escape clears *and* commits, matching the clear button.
            event.preventDefault();
            setDraft('');
            onSearch('');
          }
        }}
        // Hide the native WebKit clear affordance: the field has its own clear button.
        className="min-w-0 flex-1 placeholder:text-text-muted md:h-8 [&::-webkit-search-cancel-button]:appearance-none"
        aria-label={t('cardBrowser.search')}
        placeholder={t('cardBrowser.searchPlaceholder')}
      />
      {draft === '' ? null : (
        <InputGroupAddon align="inline-end" className="py-0">
          <IconButton
            icon={<X />}
            aria-label={t('cardBrowser.clearSearch')}
            onClick={() => {
              setDraft('');
              onSearch('');
            }}
          />
        </InputGroupAddon>
      )}
    </div>
  );
}
