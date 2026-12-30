/**
 * What the Root needs from the list to follow a highlight. Options are counted as Base UI counts
 * them; the list maps an option to its row, since group headings are rows too.
 */
export type OptionScroller = {
  /** How many options the filtered list holds. */
  optionCount: number;
  /** Scrolls the list so the option at `index` (among the options) is visible. */
  scrollToOption: (index: number, align: 'start' | 'end') => void;
};
