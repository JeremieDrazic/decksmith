import { Combobox } from '@base-ui/react/combobox';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Check } from 'lucide-react';
import {
  useCallback,
  useImperativeHandle,
  useRef,
  type CSSProperties,
  type RefObject,
} from 'react';
import { cn } from '../../cn';
import type { FIELD_CONTROL } from '../../field-control';
import { OPTION_HIGHLIGHT } from '../../floating/option-highlight';
import { CONTROL_MIN_HEIGHT } from '../../sizing/control-min-height';
import { CONTROL_TEXT } from '../../sizing/control-text';
import type { OptionVirtualizer } from '../option-virtualizer.types';
import type { SearchOption } from '../search-option.types';

/** A row's height before it is measured: the control height of the size (a long label wraps taller). */
const ROW_ESTIMATE = { xs: 24, sm: 32, md: 36, lg: 44 } as const;

/** Rows rendered beyond the viewport on each side, so a fast scroll never shows a blank. */
const OVERSCAN = 12;

type OptionListProps = {
  emptyMessage: string;
  controlSize: keyof typeof FIELD_CONTROL.sizes;
  className?: string;
  /** Names the list when no popup does (inline mode). */
  label?: string;
  /** Filled with the list's virtualizer, so the Root can scroll to a highlight (`useVirtualOptions`). */
  virtualizerRef: RefObject<OptionVirtualizer | null>;
};

/**
 * The matching options of a searchable selector, plus its always-mounted empty live region. It must
 * render inside a Base UI `Combobox.Root` whose items are {@link SearchOption}s.
 *
 * Single and multiple choice share one row: the option's icon leads (it identifies the option), and
 * a selected option shows a check at the trailing edge (it is state). The check slot keeps its width
 * when empty, so a label never shifts when ticked. The listbox's `aria-multiselectable` (set by the
 * Root) is what tells assistive technology several can be chosen.

 */
function OptionRow({
  option,
  controlSize,
  position,
}: {
  option: SearchOption;
  controlSize: keyof typeof FIELD_CONTROL.sizes;
  /** Where the virtualizer places the row: its index in the filtered list, offset and size. */
  position: {
    index: number;
    count: number;
    style: CSSProperties;
    measure: (element: Element | null) => void;
  };
}) {
  return (
    <Combobox.Item
      value={option}
      index={position.index}
      data-index={position.index}
      ref={position.measure}
      aria-setsize={position.count}
      aria-posinset={position.index + 1}
      style={position.style}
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

/**
 * The list of matching options, virtualized: only the rows near the viewport are mounted, so a
 * list of a thousand editions opens as fast as one of ten. The listbox itself is the scroll
 * element (its container gives it a height); the rows are absolutely placed in a spacer as tall
 * as the whole list, so the scrollbar stays true.
 */
export function OptionList({
  emptyMessage,
  controlSize,
  className,
  label,
  virtualizerRef,
}: OptionListProps) {
  const filtered = Combobox.useFilteredItems<SearchOption>();
  const scrollElement = useRef<HTMLDivElement | null>(null);
  const virtualizer = useVirtualizer({
    count: filtered.length,
    getScrollElement: () => scrollElement.current,
    estimateSize: () => ROW_ESTIMATE[controlSize],
    overscan: OVERSCAN,
    // The listbox's own padding (p-1): a row scrolled to an edge keeps it.
    scrollPaddingStart: 4,
    scrollPaddingEnd: 4,
  });
  useImperativeHandle(virtualizerRef, () => virtualizer, [virtualizer]);
  // The popup mounts the list after the virtualizer exists: measure once it has a scroll element.
  const attachScrollElement = useCallback(
    (element: HTMLDivElement | null) => {
      scrollElement.current = element;
      if (element) virtualizer.measure();
    },
    [virtualizer]
  );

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
        ref={attachScrollElement}
        aria-label={label}
        className={cn('empty:hidden', className)}
      >
        {filtered.length > 0 ? (
          <div
            role="presentation"
            className="relative w-full"
            style={{ height: virtualizer.getTotalSize() }}
          >
            {virtualizer.getVirtualItems().map((row) => {
              const option = filtered[row.index];
              return option ? (
                <OptionRow
                  key={option.value}
                  option={option}
                  controlSize={controlSize}
                  position={{
                    index: row.index,
                    count: filtered.length,
                    measure: virtualizer.measureElement,
                    style: {
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      transform: `translateY(${row.start}px)`,
                    },
                  }}
                />
              ) : null;
            })}
          </div>
        ) : null}
      </Combobox.List>
    </>
  );
}
