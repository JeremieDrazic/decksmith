import { ChevronRight } from 'lucide-react';
import { useId, useRef, type ReactNode } from 'react';

import { cn } from '../../lib/cn';
import { FIELD_CONTROL } from '../../lib/field-control';
import { CONTROL_MIN_HEIGHT } from '../../lib/sizing/control-min-height';
import { Field, FieldLabel } from '../Field/Field';
import { Tag } from '../Tag/Tag';

import { useSheetStack } from './SheetStack';

type SheetStackRowChip = { value: string; label: string };

type SheetStackRowProps = {
  /** The filter's name, shown as the field's label above it. */
  label: string;
  /** A control at the end of the label row, acting on the whole choice (an any/all operator). */
  labelAction?: ReactNode;
  /** The id of the {@link SheetStackPage} this row opens. */
  pageId: string;
  /** Shown, muted, while nothing is selected ("Any format"). */
  placeholder: string;
  className?: string;
} & (
  | {
      /** The current single choice, as text. */
      value?: string;
      chips?: never;
      onRemove?: never;
      removeLabel?: never;
    }
  | {
      value?: never;
      /** The current multiple choice, as removable chips (all of them, wrapping). */
      chips: SheetStackRowChip[];
      onRemove: (value: string) => void;
      /** Accessible name of a chip's remove button, from its label. */
      removeLabel: (label: string) => string;
    }
);

/**
 * A root field that opens a {@link SheetStackPage}: the filter's label above a field-styled box
 * showing the current selection (text, or removable chips that wrap like the card-type field's
 * terms) and a chevron. Pressing the box, or Enter / Space on it, pushes `pageId`. Use inside a
 * {@link SheetStackRoot} for a selector whose list is too long for inline toggles, so on a phone it
 * opens a sub-page instead of a popover stacked over the sheet (#208).
 *
 * A button cannot contain buttons, so the chips' remove buttons are siblings of the opening button,
 * which is stretched under them. The button's name is the label; its description is the selection
 * (or the placeholder), so a screen reader hears "Keyword, button, Flying, Trample". It is sized
 * `lg`, the sheet's touch size, and grows a row at a time as chips wrap.
 */
export function SheetStackRow({
  label,
  labelAction,
  pageId,
  placeholder,
  className,
  value,
  chips,
  onRemove,
  removeLabel,
}: SheetStackRowProps) {
  const { push } = useSheetStack();
  const id = useId();
  const valueId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const selection = chips ? chips.map((chip) => chip.label).join(', ') : (value ?? '');

  return (
    <Field className={cn('gap-1.5', className)}>
      {labelAction === undefined ? (
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
      ) : (
        <div className="flex items-center justify-between gap-2">
          <FieldLabel htmlFor={id}>{label}</FieldLabel>
          {labelAction}
        </div>
      )}
      <div
        className={cn(
          FIELD_CONTROL.base,
          FIELD_CONTROL.sizes.lg,
          // Grows with wrapped chips: chip (h-8) + py-1 + border stays under the lg floor.
          CONTROL_MIN_HEIGHT.lg,
          'relative flex h-auto w-full items-center gap-2 py-1 pr-3',
          chips && chips.length > 0 ? 'pl-1' : 'pl-3'
        )}
      >
        <button
          ref={buttonRef}
          id={id}
          type="button"
          aria-describedby={valueId}
          onClick={() => push(pageId)}
          // The visible focus ring is on the box (FIELD_CONTROL); `outline-hidden` keeps a focus
          // outline that forced-colors mode paints, where that ring (a shadow) is dropped.
          className="absolute inset-0 cursor-pointer rounded-interactive outline-none focus-visible:outline-hidden"
        >
          <span id={valueId} className="sr-only">
            {selection === '' ? placeholder : selection}
          </span>
        </button>
        {/* Presses fall through to the button, except on the remove buttons. */}
        <div className="pointer-events-none relative flex min-w-0 flex-1 flex-wrap items-center gap-1">
          {selection === '' ? (
            <span className="min-w-0 truncate text-text-muted">{placeholder}</span>
          ) : null}
          {chips === undefined ? (
            <span className="min-w-0 truncate">{value}</span>
          ) : (
            chips.map((chip) => (
              <Tag
                key={chip.value}
                tone="accent"
                size="sm"
                className="h-8 max-w-full gap-1 text-xs [&_button]:pointer-events-auto [&_button]:grid [&_button]:size-6 [&_button]:place-items-center"
                onDismiss={() => {
                  onRemove(chip.value);
                  // The pressed chip is about to unmount: keep focus in the field.
                  buttonRef.current?.focus();
                }}
                dismissLabel={removeLabel(chip.label)}
              >
                <span className="truncate">{chip.label}</span>
              </Tag>
            ))
          )}
        </div>
        <ChevronRight
          aria-hidden="true"
          className="pointer-events-none relative size-4 shrink-0 text-text-muted"
        />
      </div>
    </Field>
  );
}
