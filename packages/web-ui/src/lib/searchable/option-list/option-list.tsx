import { Combobox } from '@base-ui/react/combobox';
import { measureElement, useVirtualizer, type Virtualizer } from '@tanstack/react-virtual';
import { Check } from 'lucide-react';
import {
  memo,
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
  type CSSProperties,
  type RefObject,
} from 'react';
import { cn } from '../../cn';
import type { FIELD_CONTROL } from '../../field-control';
import { OPTION_HIGHLIGHT } from '../../floating/option-highlight';
import { CONTROL_MIN_HEIGHT } from '../../sizing/control-min-height';
import { CONTROL_TEXT } from '../../sizing/control-text';
import { listRows } from '../list-rows/list-rows';
import { measureFloatingRow } from '../measure-floating-row/measure-floating-row';
import type { OptionScroller } from '../option-scroller.types';
import type { SearchOption, SearchOptionGroup } from '../search-option.types';

/** A row's height before it is measured: the control height of the size (a long label wraps taller). */
const ROW_ESTIMATE = { xs: 24, sm: 32, md: 36, lg: 44 } as const;

/** A group heading's height, the same at every size: its padding and one line of `text-xs`. */
const HEADING_ESTIMATE = 30;

/** Rows rendered beyond the viewport on each side, so a fast scroll never shows a blank. */
const OVERSCAN = 12;

type OptionListProps = {
  emptyMessage: string;
  controlSize: keyof typeof FIELD_CONTROL.sizes;
  className?: string;
  /** Names the list when no popup does (inline mode). */
  label?: string;
  /** The list sits in a floating popup, which gets its width after the first commit. */
  floating?: boolean;
  /** Filled with the list's scroller, so the Root can scroll to a highlight (`useVirtualOptions`). */
  virtualizerRef: RefObject<OptionScroller | null>;
};

/** Where a virtual row sits: its index among the rows, its offset, and the virtualizer's measurer. */
type RowPlace = {
  row: number;
  start: number;
  measure: (element: Element | null) => void;
};

/** Places a virtual row: absolutely, at its offset in the spacer. */
function rowStyle(start: number): CSSProperties {
  return {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    transform: `translateY(${start}px)`,
  };
}

/**
 * One option. Single and multiple choice share this row: the option's icon leads (it identifies the
 * option), and a selected option shows a check at the trailing edge (it is state). The check slot
 * keeps its width when empty, so a label never shifts when ticked. The listbox's
 * `aria-multiselectable` (set by the Root) is what tells assistive technology several can be chosen.
 *
 * Memoised, with flat props: Base UI's item reads its own selected and highlighted state, so a pick
 * or a move of the highlight renders the one or two rows it concerns, never the whole visible list.
 */
const OptionRow = memo(function OptionRow({
  option,
  controlSize,
  index,
  count,
  row,
  start,
  measure,
}: RowPlace & {
  option: SearchOption;
  controlSize: keyof typeof FIELD_CONTROL.sizes;
  /** The option's index among the options (Base UI's index), and how many there are. */
  index: number;
  count: number;
}) {
  return (
    <Combobox.Item
      value={option}
      index={index}
      // The virtualizer measures by row (headings included); Base UI indexes by option.
      data-index={row}
      ref={measure}
      aria-setsize={count}
      aria-posinset={index + 1}
      style={rowStyle(start)}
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
      {option.detail ? <span className="shrink-0 text-text-muted">{option.detail}</span> : null}
      <span aria-hidden="true" className="flex size-4 shrink-0 items-center justify-center">
        <Combobox.ItemIndicator>
          <Check className="size-4 text-accent-text" />
        </Combobox.ItemIndicator>
      </span>
    </Combobox.Item>
  );
});

/**
 * A heading over a run of grouped options (a main edition over its sub-editions), in the menus'
 * group-label style. Decorative for assistive technology: the options it heads carry their own full
 * names, and a virtualized list cannot wrap a run in a `role="group"`.
 */
const GroupHeading = memo(function GroupHeading({
  group,
  row,
  start,
  measure,
}: RowPlace & { group: SearchOptionGroup }) {
  return (
    <div
      aria-hidden="true"
      data-slot="option-group-heading"
      data-index={row}
      ref={measure}
      style={rowStyle(start)}
      className="flex items-baseline gap-2 px-2 pt-2.5 pb-1 font-mono text-xs tracking-wide text-text-muted uppercase"
    >
      <span className="min-w-0 flex-1 truncate">{group.label}</span>
      {group.detail ? <span className="shrink-0">{group.detail}</span> : null}
    </div>
  );
});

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
  floating = false,
  virtualizerRef,
}: OptionListProps) {
  const filtered = Combobox.useFilteredItems<SearchOption>();
  // Laid out once per filtered list: the rows keep their identity, so the memoised rows can skip.
  const { rows, rowOfOption } = useMemo(() => listRows(filtered), [filtered]);
  const scrollElement = useRef<HTMLDivElement | null>(null);
  const virtualizer: Virtualizer<HTMLDivElement, Element> = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollElement.current,
    // Exact for a heading and for a one-line option: the rows are then placed once, not twice.
    estimateSize: (row) =>
      rows[row]?.kind === 'heading' ? HEADING_ESTIMATE : ROW_ESTIMATE[controlSize],
    // In a popup, a row is not measured before the popup has its width (`measureFloatingRow`).
    measureElement: floating ? measureFloatingRow : measureElement,
    overscan: OVERSCAN,
    // The listbox's own padding (p-1): a row scrolled to an edge keeps it.
    scrollPaddingStart: 4,
    scrollPaddingEnd: 4,
  });
  // Base UI counts options; headings are rows too, so an option is scrolled to through its row.
  useImperativeHandle(
    virtualizerRef,
    () => ({
      optionCount: filtered.length,
      scrollToOption: (index, align) => {
        const row = rowOfOption[index];
        if (row !== undefined) virtualizer.scrollToIndex(row, { align });
      },
    }),
    [virtualizer, filtered.length, rowOfOption]
  );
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
            {virtualizer.getVirtualItems().map((virtualRow) => {
              const row = rows[virtualRow.index];
              if (!row) return null;
              const place = {
                row: virtualRow.index,
                start: virtualRow.start,
                measure: virtualizer.measureElement,
              };
              return row.kind === 'heading' ? (
                <GroupHeading key={`group-${row.group.key}`} group={row.group} {...place} />
              ) : (
                <OptionRow
                  key={row.option.value}
                  option={row.option}
                  controlSize={controlSize}
                  index={row.index}
                  count={filtered.length}
                  {...place}
                />
              );
            })}
          </div>
        ) : null}
      </Combobox.List>
    </>
  );
}
