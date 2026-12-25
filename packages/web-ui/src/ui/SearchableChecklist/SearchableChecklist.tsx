import { Check } from 'lucide-react';
import { useState } from 'react';

import { cn } from '../../lib/cn';
import { FIELD_CONTROL } from '../../lib/field-control';
import { CONTROL_TEXT } from '../../lib/sizing/control-text';
import { Input } from '../Input/Input';
import type { SearchOption } from '../SearchableSelect/SearchableSelect';

export type SearchableChecklistProps = {
  /** All selectable options; filtered client-side by label and value. */
  options: SearchOption[];
  /** Selected option values. */
  values: string[];
  /** Called with the next list of selected values when a row is toggled. */
  onChange: (values: string[]) => void;
  /** Accessible name for the search field (it carries no visible label in a sheet). */
  searchLabel: string;
  /** Placeholder shown in the empty search field. */
  searchPlaceholder?: string;
  /** Shown when the query matches no option. */
  emptyMessage: string;
  /** Sizes the search field and row text to the surrounding controls. */
  controlSize?: keyof typeof FIELD_CONTROL.sizes;
};

/**
 * A non-floating searchable multi-select: a persistent search field over a scrollable list of
 * checkable rows. The flat, always-open counterpart to {@link SearchableMultiSelect} (which floats a
 * popup over a trigger) — for places where a popup must not stack over an existing surface, such as a
 * mobile filter sheet's sub-page (#208).
 *
 * Each row is a single `role="checkbox"` button so the whole row is the hit target — a generous touch
 * area for a sheet, and larger than a checkbox-plus-label would be. Being a native `<button>`, Space
 * toggles it with no roving-focus effect to own, and its text is its accessible name; the leading box
 * is a decorative indicator driven by the row's selected state.
 *
 * Presentational: the caller owns the options and the selected values (and resets any paging on
 * change). Selection lives in `values`; the search query is local draft state. Props are documented
 * on {@link SearchableChecklistProps}.
 */
export function SearchableChecklist({
  options,
  values,
  onChange,
  searchLabel,
  searchPlaceholder,
  emptyMessage,
  controlSize = 'md',
}: SearchableChecklistProps) {
  const [query, setQuery] = useState('');
  const normalized = query.trim().toLowerCase();
  const filtered =
    normalized === ''
      ? options
      : options.filter((option) =>
          `${option.label} ${option.value}`.toLowerCase().includes(normalized)
        );
  const selected = new Set(values);

  function toggle(value: string) {
    onChange(selected.has(value) ? values.filter((v) => v !== value) : [...values, value]);
  }

  return (
    <div className="flex flex-col gap-2">
      <Input
        type="search"
        controlSize={controlSize}
        aria-label={searchLabel}
        placeholder={searchPlaceholder}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {filtered.length === 0 ? (
        <p className={cn('px-1 py-3 text-text-muted', CONTROL_TEXT[controlSize])}>{emptyMessage}</p>
      ) : (
        <ul className="flex flex-col">
          {filtered.map((option) => {
            const checked = selected.has(option.value);
            return (
              <li key={option.value}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() => toggle(option.value)}
                  className="flex w-full items-center gap-3 rounded-interactive px-1 py-2 text-left outline-none hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-border-focus focus-visible:ring-offset-1 focus-visible:ring-offset-bg"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'flex size-4 shrink-0 items-center justify-center rounded-sm border transition-colors duration-fast [&>svg]:size-3',
                      checked
                        ? 'border-accent bg-accent text-on-accent'
                        : 'border-border-interactive bg-surface'
                    )}
                  >
                    {checked ? <Check /> : null}
                  </span>
                  {option.icon}
                  <span className={cn('truncate', CONTROL_TEXT[controlSize])}>{option.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
