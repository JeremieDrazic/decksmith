import { Combobox } from '@base-ui/react/combobox';
import type { BaseUIEvent } from '@base-ui/react/types';
import { Check, ChevronDown, Search } from 'lucide-react';
import {
  useContext,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { cn } from '../../lib/cn';
import { FIELD_CONTROL } from '../../lib/field-control';
import { POPUP_ANIMATION } from '../../lib/floating/animations';
import { LIST_MAX_HEIGHT } from '../../lib/floating/list-max-height';
import { OPTION_HIGHLIGHT } from '../../lib/floating/option-highlight';
import { ModalLayerContext } from '../../lib/floating/modal-layer-context';
import { CONTROL_MIN_HEIGHT } from '../../lib/sizing/control-min-height';
import { CONTROL_TEXT } from '../../lib/sizing/control-text';

export type SearchOption = { value: string; label: string; icon?: ReactNode };

type ControlSize = keyof typeof FIELD_CONTROL.sizes;

export type SearchableSelectProps = {
  /** ID of the form control: the trigger, or the search field when `inline`. */
  id: string;
  /** Accessible name of the choice; keep it consistent with the caller's visible label. */
  label: string;
  /** Selected option key. An empty string represents the unfiltered choice. */
  value: string;
  /** Local options, filtered by label and key. Icons should be decorative. */
  options: SearchOption[];
  /** Accessible name of the search field at the top of the list. */
  searchLabel: string;
  searchPlaceholder?: string;
  emptyMessage: string;
  /** Called on committed selection, including the empty choice, never for a search draft. */
  onChange: (value: string) => void;
  controlSize?: ControlSize;
  disabled?: boolean;
  invalid?: boolean;
  /** IDs of help/error elements rendered by the caller. */
  describedBy?: string;
  /**
   * Render the search field and the list in place, without a trigger or a popup. Use it where the
   * surrounding surface already is the "opened" state, such as a mobile sheet sub-page.
   */
  inline?: boolean;
};

function matches(option: SearchOption, query: string): boolean {
  return `${option.label} ${option.value}`
    .toLocaleLowerCase()
    .includes(query.trim().toLocaleLowerCase());
}

/**
 * Appends text to an input through its native value setter and an `input` event, so React and Base
 * UI receive it exactly as typing. Writing the controlled value from state instead bypasses Base UI's
 * input handling: it would not treat the draft as typed after opening, and its list navigation would
 * keep indexing the unfiltered options.
 */
function typeInto(input: HTMLInputElement, text: string) {
  // The prototype's setter, run on this input: React tracks its own setter and would drop the event.
  Reflect.set(HTMLInputElement.prototype, 'value', input.value + text, input);
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

/** The search field heading the option list, in the popup or in place. */
function SearchField({
  id,
  label,
  placeholder,
  controlSize,
  onFocus,
  choiceLabel,
}: {
  id?: string;
  label: string;
  /**
   * The visible name of the choice, prefixed to the search field's name where no trigger carries
   * it (inline mode), so the name contains the visible label (WCAG 2.5.3, voice control).
   */
  choiceLabel?: string;
  placeholder?: string;
  controlSize: ControlSize;
  onFocus?: (event: FocusEvent<HTMLInputElement>) => void;
}) {
  // An explicit labelledby: inside a Field, Base UI would otherwise label this input with the
  // field's own label, giving the search the same name as the choice it searches.
  const labelId = useId();
  const choiceLabelId = useId();
  return (
    <div
      className={cn(
        FIELD_CONTROL.base,
        FIELD_CONTROL.sizes[controlSize],
        'flex items-center gap-2 px-3'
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

/** Matching options with their selected check, plus the always-mounted empty live region. */
function OptionList({
  emptyMessage,
  controlSize,
  className,
  label,
}: {
  emptyMessage: string;
  controlSize: ControlSize;
  className?: string;
  /** Names the list when no popup does (inline mode). */
  label?: string;
}) {
  return (
    <>
      <Combobox.Empty
        // Never display:none: a live region removed from rendering while empty may miss its first
        // announcement. Empty, it has no content and no padding, so it takes no space.
        className={cn('px-2 text-text-muted empty:p-0', CONTROL_TEXT[controlSize])}
      >
        {emptyMessage}
      </Combobox.Empty>
      <Combobox.List
        aria-label={label}
        className={cn('overflow-y-auto overscroll-contain scroll-py-1 empty:hidden', className)}
      >
        {(option: SearchOption) => (
          <Combobox.Item
            key={option.value}
            value={option}
            className={cn(
              'relative flex cursor-default items-center gap-2 rounded-interactive px-2 text-text outline-none select-none',
              CONTROL_MIN_HEIGHT[controlSize],
              CONTROL_TEXT[controlSize],
              'data-[highlighted]:bg-surface-hover data-[selected]:text-accent-text',
              OPTION_HIGHLIGHT
            )}
          >
            {option.icon}
            <span className="min-w-0 flex-1 break-words">{option.label}</span>
            <Combobox.ItemIndicator className="shrink-0">
              <Check aria-hidden="true" className="text-accent-text" />
            </Combobox.ItemIndicator>
          </Combobox.Item>
        )}
      </Combobox.List>
    </>
  );
}

/**
 * A searchable single choice over a bounded local list (edition, format…). Closed, a button-like
 * trigger shows the committed choice; opened, a search field at the top of the popup filters the
 * options below. Abandoning a search leaves the committed choice untouched. `inline` renders the same
 * search and list in place, for a surface that is already the opened state (a sheet sub-page).
 *
 * Use it for closed lists too long to scan at a glance (more than ~10 options); a short list is a
 * plain `Select`, and free-text entry is an editable field. See design-rules.md.
 */
export function SearchableSelect({
  id,
  label,
  value,
  options,
  searchLabel,
  searchPlaceholder,
  emptyMessage,
  onChange,
  controlSize = 'md',
  disabled,
  invalid,
  describedBy,
  inline = false,
}: SearchableSelectProps) {
  const inModal = useContext(ModalLayerContext);
  const [open, setOpen] = useState(false);
  // The search draft is local and separate from the committed value: only typing changes it, so
  // selecting never writes the option's label into the search field.
  const [query, setQuery] = useState('');
  // Characters typed on the trigger before the search field has focus (see typeToOpen).
  const pendingDraft = useRef('');
  const selected = options.find((option) => option.value === value) ?? null;

  const root = {
    items: options,
    filter: (option: SearchOption, search: string) => matches(option, search),
    value: selected,
    disabled,
    inputValue: query,
    isItemEqualToValue: (a: SearchOption, b: SearchOption) => a.value === b.value,
    itemToStringLabel: (option: SearchOption) => option.label,
    onInputValueChange: (next: string, details: Combobox.Root.ChangeEventDetails) => {
      if (details.reason === 'input-change' || details.reason === 'input-clear') setQuery(next);
    },
    onValueChange: (option: SearchOption | null) => {
      if (option !== null) onChange(option.value);
    },
  };

  if (inline) {
    return (
      <Combobox.Root<SearchOption> {...root} inline open>
        <div className="grid min-w-0 gap-2 pt-1">
          <SearchField
            id={id}
            label={searchLabel}
            choiceLabel={label}
            placeholder={searchPlaceholder}
            controlSize={controlSize}
          />
          {/* A list inside a raised panel sits on the surface tone, so it reads as one inset group. */}
          <OptionList
            label={label}
            emptyMessage={emptyMessage}
            controlSize={controlSize}
            className="rounded-surface bg-surface p-1"
          />
        </div>
      </Combobox.Root>
    );
  }

  // Typing a character on the focused trigger opens the list with that character already searched,
  // so keyboard users keep direct type-to-filter. Base UI's own trigger typeahead would instead
  // commit the first matching option without opening; a search draft must never commit a value.
  const typeToOpen = (event: BaseUIEvent<KeyboardEvent<HTMLButtonElement>>) => {
    // Focus reaches the search field one render after opening, so the next keystrokes of a fast
    // typist still land here: keep appending them (a space included), let Backspace edit them, and
    // don't let Enter or Space toggle the popup shut.
    if (open && (event.key === 'Enter' || event.key === 'Backspace')) {
      event.preventBaseUIHandler();
      event.preventDefault();
      if (event.key === 'Backspace') pendingDraft.current = pendingDraft.current.slice(0, -1);
      return;
    }
    // Closed, Space opens the popup like a native select. Keys without a printable value (and the
    // `Unidentified` keys of some mobile IMEs) keep Base UI's default handling.
    if (event.key.length !== 1 || (event.key === ' ' && !open)) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventBaseUIHandler();
    event.preventDefault();
    // Held until the search field takes focus, then typed into it (see typeInto). Keystrokes that
    // arrive before focus moves accumulate here in order.
    pendingDraft.current += event.key;
    if (!open) event.currentTarget.click();
  };

  return (
    <div className="min-w-0">
      <Combobox.Root<SearchOption>
        {...root}
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) {
            setQuery('');
            pendingDraft.current = '';
          }
        }}
      >
        <Combobox.Trigger
          id={id}
          // Names the trigger outside a Field; inside one, the Field label's labelledby wins.
          aria-label={label}
          aria-invalid={invalid ? true : undefined}
          aria-describedby={describedBy}
          onKeyDown={typeToOpen}
          className={cn(
            FIELD_CONTROL.base,
            FIELD_CONTROL.sizes[controlSize],
            'group flex w-full items-center gap-2 px-3 text-left'
          )}
        >
          <Combobox.Value>
            {(option: SearchOption | null) => (
              <span className="flex min-w-0 flex-1 items-center gap-2">
                {option?.icon}
                <span className="min-w-0 flex-1 truncate">{option?.label}</span>
              </span>
            )}
          </Combobox.Value>
          <Combobox.Icon className="shrink-0 text-text-muted transition-transform duration-fast group-data-[popup-open]:rotate-180">
            <ChevronDown aria-hidden="true" />
          </Combobox.Icon>
        </Combobox.Trigger>
        <Combobox.Portal>
          <Combobox.Positioner
            className={inModal ? 'z-modal' : 'z-dropdown'}
            sideOffset={4}
            align="start"
            collisionPadding={8}
          >
            <Combobox.Popup
              aria-label={label}
              className={cn(
                // Base UI's positioner variables: never past the viewport, never narrower than the trigger.
                'flex max-h-[var(--available-height)] max-w-[var(--available-width)] min-w-[var(--anchor-width)] flex-col',
                'rounded-surface bg-surface-raised p-1 shadow-popover outline-none',
                POPUP_ANIMATION
              )}
            >
              {/* Inner gutter: the search field's focus ring stays visible at the popup edge. */}
              <div className="p-1">
                <SearchField
                  label={searchLabel}
                  placeholder={searchPlaceholder}
                  controlSize={controlSize}
                  onFocus={(event) => {
                    const draft = pendingDraft.current;
                    pendingDraft.current = '';
                    if (draft) typeInto(event.currentTarget, draft);
                  }}
                />
              </div>
              <OptionList
                emptyMessage={emptyMessage}
                controlSize={controlSize}
                className={cn(LIST_MAX_HEIGHT, 'min-h-0 flex-1 p-1')}
              />
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
    </div>
  );
}
