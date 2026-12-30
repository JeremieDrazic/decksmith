import type { Virtualizer } from '@tanstack/react-virtual';

/** The virtualizer of a searchable selector's option list: its scroll element is the listbox. */
export type OptionVirtualizer = Virtualizer<HTMLDivElement, Element>;
