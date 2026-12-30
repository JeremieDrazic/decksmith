/** One path of a set icon: its `d` and whether it fills with the even-odd rule. */
export type SetIconPath = {
  /** The path's `d` attribute — path commands and numbers only. */
  d: string;
  /**
   * `fill-rule="evenodd"`, from the path itself or the nearest group or `<svg>` that sets it: inner
   * shapes are holes. `false` is the SVG default, `nonzero`.
   */
  evenOdd: boolean;
};

/**
 * A set icon as data — the output of {@link parseSetIcon}: the SVG's coordinate box and its paths,
 * rendered by our own component in `currentColor` (ADR-0036). Never markup.
 */
export type SetIcon = {
  /** The SVG's `viewBox`, e.g. `0 0 1024 1024`. */
  viewBox: string;
  /** Every `<path>`, in document order. */
  paths: SetIconPath[];
};
