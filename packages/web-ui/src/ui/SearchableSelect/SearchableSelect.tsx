import { Combobox } from '@base-ui/react/combobox';
import { Check, ChevronDown } from 'lucide-react';
import { useContext, useRef, type ReactNode } from 'react';
import { FIELD_CONTROL } from '../../lib/field-control';
import { POPUP_ANIMATION } from '../../lib/floating/animations';
import { ModalLayerContext } from '../../lib/floating/modal-layer-context';
import { cn } from '../../lib/cn';

export type SearchOption = { value: string; label: string; icon?: ReactNode };

export type SearchableSelectProps = {
  /** Native input ID, paired with the caller's visible label. */
  id: string;
  /** Accessible name; keep it consistent with the visible label. */
  label: string;
  /** Selected option key. An empty string represents the unfiltered choice. */
  value: string;
  /** Local options, filtered by label and key. Icons should be decorative. */
  options: SearchOption[];
  emptyMessage: string;
  /** Called on committed selection, including the empty choice, never for a text draft. */
  onChange: (value: string) => void;
  controlSize?: keyof typeof FIELD_CONTROL.sizes;
  disabled?: boolean;
  invalid?: boolean;
  /** IDs of help/error elements rendered by the caller. */
  describedBy?: string;
};

/** A searchable single selection inside a scrollable panel. Options expand in place. */
export function SearchableSelect({
  id,
  label,
  value,
  options,
  emptyMessage,
  onChange,
  controlSize = 'md',
  disabled,
  invalid,
  describedBy,
}: SearchableSelectProps) {
  const inModal = useContext(ModalLayerContext);
  // Anchor the list to the whole bordered field. Base UI's Combobox positions against its input by
  // default, so --anchor-width would be the input's width (narrower than the field) and the popup
  // would open at a fraction of the trigger width. Select anchors to its full trigger; match that.
  const fieldRef = useRef<HTMLDivElement>(null);
  const selected = options.find((option) => option.value === value) ?? null;
  return (
    <div className="min-w-0">
      <Combobox.Root<SearchOption>
        modal={false}
        disabled={disabled}
        openOnInputClick
        items={options}
        value={value ? selected : null}
        isItemEqualToValue={(a, b) => a.value === b.value}
        itemToStringLabel={(option) => option.label}
        filter={(option, query) =>
          `${option.label} ${option.value}`
            .toLocaleLowerCase()
            .includes(query.trim().toLocaleLowerCase())
        }
        onInputValueChange={(_next, details) => {
          // Escape may reach the input after the popup has closed; retain the committed choice.
          if (details.reason === 'escape-key' && selected !== null) details.cancel();
        }}
        onValueChange={(option, details) => {
          if (details.reason !== 'input-clear' && option !== null) onChange(option.value);
        }}
      >
        <Combobox.InputGroup
          ref={fieldRef}
          className={cn(
            FIELD_CONTROL.base,
            FIELD_CONTROL.sizes[controlSize],
            'flex w-full items-center gap-2 px-3'
          )}
        >
          {selected?.icon}
          <Combobox.Input
            id={id}
            aria-label={label}
            aria-invalid={invalid ? true : undefined}
            aria-describedby={describedBy}
            placeholder={selected?.label}
            onFocus={(event) => event.currentTarget.select()}
            className="h-full min-w-0 flex-1 truncate bg-transparent text-inherit placeholder:text-text-muted outline-none"
          />
          <Combobox.Trigger
            aria-label={label}
            tabIndex={-1}
            aria-hidden="true"
            className="grid h-full w-7 shrink-0 place-items-center text-text-muted"
          >
            <ChevronDown className="size-4" aria-hidden="true" />
          </Combobox.Trigger>
        </Combobox.InputGroup>
        <Combobox.Portal>
          <Combobox.Positioner
            anchor={fieldRef}
            className={inModal ? 'z-modal' : 'z-dropdown'}
            sideOffset={4}
            align="start"
          >
            <Combobox.Popup
              className={cn(
                'min-w-[var(--anchor-width)] rounded-surface bg-surface-raised p-1 shadow-popover',
                POPUP_ANIMATION
              )}
            >
              <Combobox.Empty className="px-2 text-sm text-text-muted">
                {emptyMessage}
              </Combobox.Empty>
              <Combobox.List className="max-h-48 overflow-y-auto overscroll-contain">
                {(option: SearchOption) => (
                  <Combobox.Item
                    key={option.value}
                    value={option}
                    className="flex min-h-11 items-center gap-2 rounded-interactive px-2 text-sm data-[highlighted]:bg-surface-hover md:min-h-8"
                  >
                    {option.icon}
                    <span className="min-w-0 flex-1 break-words">{option.label}</span>
                    <Combobox.ItemIndicator>
                      <Check className="size-4 text-accent-text" aria-hidden="true" />
                    </Combobox.ItemIndicator>
                  </Combobox.Item>
                )}
              </Combobox.List>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
    </div>
  );
}
