import type { Combobox } from '@base-ui/react/combobox';
import { useRef, type RefObject } from 'react';

import { highlightScroll } from '../highlight-scroll/highlight-scroll';
import type { OptionVirtualizer } from '../option-virtualizer.types';
import type { SearchOption } from '../search-option.types';

type VirtualOptions = {
  /** Spread on `Combobox.Root`: the list is virtualized, and a highlight scrolls it. */
  root: Pick<Combobox.Root.Props<SearchOption>, 'virtualized' | 'onItemHighlighted'>;
  /** Handed to the `OptionList`, which fills it with its virtualizer. */
  virtualizerRef: RefObject<OptionVirtualizer | null>;
};

/**
 * Wires a searchable selector's `Combobox.Root` to its virtualized `OptionList`: the Root reports
 * which option is highlighted, the list owns the virtualizer, and this ref joins the two so a
 * highlight far from the viewport scrolls the list (Base UI's virtualized combobox pattern).
 *
 * @returns The Root props, and the ref for the list.
 */
export function useVirtualOptions(): VirtualOptions {
  const virtualizerRef = useRef<OptionVirtualizer | null>(null);
  return {
    virtualizerRef,
    root: {
      virtualized: true,
      onItemHighlighted: (item, { reason, index }) => {
        const virtualizer = virtualizerRef.current;
        if (!item || !virtualizer) return;
        const align = highlightScroll(reason, index, virtualizer.options.count);
        if (align) {
          // After Base UI has committed the highlight, so the scroll lands on the new row.
          queueMicrotask(() => virtualizer.scrollToIndex(index, { align }));
        }
      },
    },
  };
}
