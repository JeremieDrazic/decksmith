import type { Combobox } from '@base-ui/react/combobox';
import { useState } from 'react';
import { matchesOption } from '../matches-option/matches-option';
import type { SearchOption } from '../search-option.types';
import { useTypeToOpen } from '../use-type-to-open/use-type-to-open';

const isSameOption = (a: SearchOption, b: SearchOption) => a.value === b.value;
const optionLabel = (option: SearchOption) => option.label;

/**
 * The search draft and open state shared by the searchable selectors (SearchableSelect,
 * SearchableMultiSelect). The draft is separate from the committed value: only typing changes it,
 * so a pick never writes an option's label into the search (single) nor clears it (multiple, where
 * the next match stays one tick away). Closing the popup resets the draft and type-to-open.
 *
 * @returns `draft`, the Combobox.Root props of both modes; `popup`, the extra Root props of the
 *   popup mode; `typeToOpen`, the trigger and search-field handlers.
 */
export function useSearchDraft() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const typeToOpen = useTypeToOpen(open);

  return {
    typeToOpen,
    draft: {
      filter: matchesOption,
      inputValue: query,
      isItemEqualToValue: isSameOption,
      itemToStringLabel: optionLabel,
      onInputValueChange: (next: string, details: Combobox.Root.ChangeEventDetails) => {
        // Base UI's clear after an option press is not a user edit.
        if (details.isItemPress) return;
        if (details.reason === 'input-change' || details.reason === 'input-clear') setQuery(next);
      },
    },
    popup: {
      open,
      onOpenChange: (next: boolean) => {
        setOpen(next);
        if (!next) {
          setQuery('');
          typeToOpen.clear();
        }
      },
    },
  };
}
