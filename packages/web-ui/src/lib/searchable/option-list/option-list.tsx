import { Combobox } from '@base-ui/react/combobox';
import { Check } from 'lucide-react';
import { cn } from '../../cn';
import type { FIELD_CONTROL } from '../../field-control';
import { OPTION_HIGHLIGHT } from '../../floating/option-highlight';
import { CONTROL_MIN_HEIGHT } from '../../sizing/control-min-height';
import { CONTROL_TEXT } from '../../sizing/control-text';
import type { SearchOption } from '../search-option.types';

type OptionListProps = {
  emptyMessage: string;
  controlSize: keyof typeof FIELD_CONTROL.sizes;
  /** Several values: a leading checkbox per option instead of a trailing check. */
  multiple?: boolean;
  className?: string;
  /** Names the list when no popup does (inline mode). */
  label?: string;
};

/**
 * The matching options of a searchable selector, plus its always-mounted empty live region. It must
 * render inside a Base UI `Combobox.Root` whose items are {@link SearchOption}s.
 */
export function OptionList({
  emptyMessage,
  controlSize,
  multiple = false,
  className,
  label,
}: OptionListProps) {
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
              'group relative flex cursor-default items-center gap-2 rounded-interactive px-2 text-text outline-none select-none',
              CONTROL_MIN_HEIGHT[controlSize],
              CONTROL_TEXT[controlSize],
              'data-[highlighted]:bg-surface-hover',
              multiple ? null : 'data-[selected]:text-accent-text',
              OPTION_HIGHLIGHT
            )}
          >
            {multiple ? (
              // A checkbox look (the Checkbox component's box), since several can be ticked.
              <span
                aria-hidden="true"
                className="flex size-4 shrink-0 items-center justify-center rounded-sm border border-border-interactive bg-surface text-on-accent transition-colors duration-fast group-data-[selected]:border-accent group-data-[selected]:bg-accent [&>svg]:size-3"
              >
                <Combobox.ItemIndicator>
                  <Check />
                </Combobox.ItemIndicator>
              </span>
            ) : null}
            {option.icon}
            <span className="min-w-0 flex-1 break-words">{option.label}</span>
            {multiple ? null : (
              <Combobox.ItemIndicator className="shrink-0">
                <Check aria-hidden="true" className="text-accent-text" />
              </Combobox.ItemIndicator>
            )}
          </Combobox.Item>
        )}
      </Combobox.List>
    </>
  );
}
