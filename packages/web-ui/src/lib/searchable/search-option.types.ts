import type { ReactNode } from 'react';

/** A heading over a run of options in the list, such as a main edition over its sub-editions. */
export type SearchOptionGroup = {
  /** Stable key: consecutive options with the same key share one heading. */
  key: string;
  /** Visible heading. */
  label: string;
  /** Quiet trailing text of the heading, such as a year. */
  detail?: string;
};

/** One choice of a searchable selector: a stable key, a visible label, an optional decorative icon. */
export type SearchOption = {
  value: string;
  label: string;
  icon?: ReactNode;
  /**
   * Quiet trailing text in the list row (such as a release year), not part of the option's name:
   * the chips and the trigger show the label only.
   */
  detail?: string;
  /** The heading this option sits under. Grouped options must be consecutive in `options`. */
  group?: SearchOptionGroup;
};
