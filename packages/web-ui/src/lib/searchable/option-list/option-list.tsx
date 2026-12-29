import { Combobox } from '@base-ui/react/combobox';
import { Check } from 'lucide-react';
import { cn } from '../../cn';
import type { FIELD_CONTROL } from '../../field-control';
import { OPTION_HIGHLIGHT } from '../../floating/option-highlight';
import { CONTROL_MIN_HEIGHT } from '../../sizing/control-min-height';
import { CONTROL_TEXT } from '../../sizing/control-text';
import type { SearchOptionGroup } from '../search-option-group.types';
import type { SearchOption } from '../search-option.types';

type OptionListProps = {
  emptyMessage: string;
  controlSize: keyof typeof FIELD_CONTROL.sizes;
  className?: string;
  /** Names the list when no popup does (inline mode). */
  label?: string;
};

/**
 * The matching options of a searchable selector, plus its always-mounted empty live region. It must
 * render inside a Base UI `Combobox.Root` whose items are {@link SearchOption}s.
 *
 * Single and multiple choice share one row: the option's icon leads (it identifies the option), and
 * a selected option shows a check at the trailing edge (it is state). The check slot keeps its width
 * when empty, so a label never shifts when ticked. The listbox's `aria-multiselectable` (set by the
 * Root) is what tells assistive technology several can be chosen.
 *
 * The Root's items may be flat options or {@link SearchOptionGroup}s; a group renders under its
 * label (a named `group` role).
 */
function OptionRow({
  option,
  controlSize,
}: {
  option: SearchOption;
  controlSize: keyof typeof FIELD_CONTROL.sizes;
}) {
  return (
    <Combobox.Item
      value={option}
      className={cn(
        'relative flex cursor-default items-center gap-2 rounded-interactive px-2 text-text outline-none select-none',
        CONTROL_MIN_HEIGHT[controlSize],
        CONTROL_TEXT[controlSize],
        'data-[highlighted]:bg-surface-hover',
        'data-[selected]:text-accent-text',
        OPTION_HIGHLIGHT
      )}
    >
      {option.icon}
      <span className="min-w-0 flex-1 break-words">{option.label}</span>
      <span aria-hidden="true" className="flex size-4 shrink-0 items-center justify-center">
        <Combobox.ItemIndicator>
          <Check className="size-4 text-accent-text" />
        </Combobox.ItemIndicator>
      </span>
    </Combobox.Item>
  );
}

export function OptionList({ emptyMessage, controlSize, className, label }: OptionListProps) {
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
        {(entry: SearchOption | SearchOptionGroup) =>
          'items' in entry ? (
            <Combobox.Group key={entry.value} items={entry.items} className="pb-1 last:pb-0">
              <Combobox.GroupLabel className="px-2 pt-1 pb-0.5 text-xs font-medium text-text-muted">
                {entry.value}
              </Combobox.GroupLabel>
              <Combobox.Collection>
                {(option: SearchOption) => (
                  <OptionRow key={option.value} option={option} controlSize={controlSize} />
                )}
              </Combobox.Collection>
            </Combobox.Group>
          ) : (
            <OptionRow key={entry.value} option={entry} controlSize={controlSize} />
          )
        }
      </Combobox.List>
    </>
  );
}
