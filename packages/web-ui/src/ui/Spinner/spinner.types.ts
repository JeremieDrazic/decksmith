import type { SPINNER_SIZE } from './spinner-size-map';

export type SpinnerSize = keyof typeof SPINNER_SIZE;

export type SpinnerProps = {
  /** Visual size; full fills an explicitly sized parent. @default 'md' */
  size?: SpinnerSize;
  /** Allows the owner to pause glyph cycling, for example during exit. @default true */
  playing?: boolean;
  className?: string;
};
