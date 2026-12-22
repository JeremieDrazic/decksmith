import { Search, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { IconButton, Input } from '@decksmith/web-ui';

/**
 * The browse search box. Commits the query on submit (Enter) rather than on every
 * keystroke: slice 1 has no debounce and no live suggestions (those arrive with the
 * advanced-search slice), so a plain search form keeps the URL writes intentional
 * and needs no timer/effect. The clear button resets and commits an empty query.
 *
 * The draft is local UI state seeded from `value`; the route remounts the field via
 * `key` when the committed query changes elsewhere (e.g. a chip removal), so no
 * prop-into-state effect is needed.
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

  function handleClear() {
    setDraft('');
    onSearch('');
  }

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(draft.trim());
      }}
      className="relative min-w-0"
    >
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-text-muted"
      />
      <Input
        type="text"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        aria-label={t('cardBrowser.search')}
        placeholder={t('cardBrowser.searchPlaceholder')}
        className="w-full pr-10 pl-9"
      />
      {draft === '' ? null : (
        <IconButton
          type="button"
          variant="ghost"
          size="sm"
          icon={<X />}
          aria-label={t('cardBrowser.clearSearch')}
          onClick={handleClear}
          className="absolute top-1/2 right-1 -translate-y-1/2"
        />
      )}
    </form>
  );
}
