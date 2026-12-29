import { Combobox } from '@base-ui/react/combobox';
import { ChevronDown } from 'lucide-react';
import { useId, type ComponentProps, type ReactNode } from 'react';
import { cn } from '../../cn';
import { FIELD_CONTROL } from '../../field-control';
import { ICON_INLINE } from '../../sizing/icon-inline';

type SearchableTriggerProps = {
  id: string;
  /** Names the trigger outside a Field; inside one, the Field label's labelledby wins. */
  label: string;
  controlSize: keyof typeof FIELD_CONTROL.sizes;
  invalid?: boolean;
  describedBy?: string;
  onKeyDown?: ComponentProps<typeof Combobox.Trigger>['onKeyDown'];
  /** What the closed trigger shows (the committed choice or a summary of the selection). */
  children: ReactNode;
};

/**
 * The button-like trigger of a searchable selector whose search lives in its popup: a field-sized
 * box showing the value, and a chevron that turns while the popup is open.
 *
 * The name is the choice (`label`, or the Field label), which a combobox does not take from its
 * content, so the shown value is the start of the accessible description: a screen reader hears
 * "Edition, combobox, Foundations" rather than the name alone.
 */
export function SearchableTrigger({
  id,
  label,
  controlSize,
  invalid,
  describedBy,
  onKeyDown,
  children,
}: SearchableTriggerProps) {
  const valueId = useId();
  return (
    <Combobox.Trigger
      id={id}
      aria-label={label}
      aria-invalid={invalid ? true : undefined}
      aria-describedby={describedBy ? `${valueId} ${describedBy}` : valueId}
      onKeyDown={onKeyDown}
      className={cn(
        FIELD_CONTROL.base,
        FIELD_CONTROL.sizes[controlSize],
        'group flex w-full items-center gap-2 px-3 text-left'
      )}
    >
      <span id={valueId} className="flex min-w-0 flex-1 items-center gap-2">
        {children}
      </span>
      <Combobox.Icon
        className={cn(
          'shrink-0 text-text-muted transition-transform duration-fast group-data-[popup-open]:rotate-180',
          ICON_INLINE[controlSize]
        )}
      >
        <ChevronDown aria-hidden="true" />
      </Combobox.Icon>
    </Combobox.Trigger>
  );
}
