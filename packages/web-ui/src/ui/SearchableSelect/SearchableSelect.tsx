import { Combobox } from '@base-ui/react/combobox';
import { Check, ChevronDown } from 'lucide-react';
import { useRef, type ReactNode } from 'react';
import { FIELD_CONTROL } from '../../lib/field-control';
import { cn } from '../../lib/cn';

export type SearchOption = { value: string; label: string; icon?: ReactNode };

type Props = {
  id: string;
  label: string;
  value: string;
  options: SearchOption[];
  emptyMessage: string;
  onChange: (value: string) => void;
  controlSize?: keyof typeof FIELD_CONTROL.sizes;
  disabled?: boolean;
  invalid?: boolean;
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
}: Props) {
  const host = useRef<HTMLDivElement>(null);
  const selected = options.find((option) => option.value === value) ?? null;
  return (
    <div ref={host} className="min-w-0">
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
        onValueChange={(option, details) => {
          if (details.reason !== 'input-clear') onChange(option?.value ?? '');
        }}
      >
        <Combobox.InputGroup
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
        <Combobox.Portal container={host}>
          <Combobox.Positioner
            className="relative! inset-auto! w-full! transform-none!"
            sideOffset={0}
          >
            <Combobox.Popup className="mt-1 rounded-interactive bg-surface p-1">
              <Combobox.Empty className="px-2 text-sm text-text-muted empty:hidden">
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
                    <span className="flex-1">{option.label}</span>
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
