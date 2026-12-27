import { Combobox } from '@base-ui/react/combobox';
import { Search } from 'lucide-react';
import { useId, type FocusEvent } from 'react';
import { cn } from '../../cn';
import { FIELD_CONTROL } from '../../field-control';

type SearchFieldProps = {
  id?: string;
  /** Accessible name of the search, such as "Search editions". */
  label: string;
  /**
   * The visible name of the choice, prefixed to the search field's name where no trigger carries
   * it (inline mode), so the name contains the visible label (WCAG 2.5.3, voice control).
   */
  choiceLabel?: string;
  placeholder?: string;
  controlSize: keyof typeof FIELD_CONTROL.sizes;
  onFocus?: (event: FocusEvent<HTMLInputElement>) => void;
};

/**
 * The search field heading a searchable option list (SearchableSelect, SearchableMultiSelect), in
 * their popup or in place. It must render inside a Base UI `Combobox.Root`.
 */
export function SearchField({
  id,
  label,
  choiceLabel,
  placeholder,
  controlSize,
  onFocus,
}: SearchFieldProps) {
  // An explicit labelledby: inside a Field, Base UI would otherwise label this input with the
  // field's own label, giving the search the same name as the choice it searches.
  const labelId = useId();
  const choiceLabelId = useId();
  return (
    <div
      className={cn(
        FIELD_CONTROL.base,
        FIELD_CONTROL.sizes[controlSize],
        'flex items-center gap-2 px-3',
        // This search input is always "expanded" (its list is open around it), so the field's
        // open-combobox border would read as focus even at rest; only real focus marks it.
        '[&:has(input[aria-expanded=true]:not(:focus-visible))]:border-border-interactive'
      )}
    >
      {choiceLabel ? (
        <span id={choiceLabelId} className="sr-only">
          {choiceLabel}
        </span>
      ) : null}
      <span id={labelId} className="sr-only">
        {label}
      </span>
      <Search aria-hidden="true" className="shrink-0 text-text-muted" />
      <Combobox.Input
        id={id}
        aria-labelledby={choiceLabel ? `${choiceLabelId} ${labelId}` : labelId}
        placeholder={placeholder}
        onFocus={onFocus}
        className="h-full min-w-0 flex-1 bg-transparent text-inherit outline-none placeholder:text-text-muted"
      />
    </div>
  );
}
