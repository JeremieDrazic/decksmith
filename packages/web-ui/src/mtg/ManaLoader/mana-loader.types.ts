import type { MANA_LOADER_SIZE } from './mana-loader-size-map';

export type ManaLoaderVisualProps = {
  /** Decorative stage size: sm = 96px, md = 144px, lg = 224px. @default 'md' */
  size?: keyof typeof MANA_LOADER_SIZE;
  /** Allows decorative motion; tab visibility and reduced motion remain respected. @default true */
  playing?: boolean;
};

export type ManaLoaderProps = ManaLoaderVisualProps & {
  /** Sigil for workspace initialization; Forge for print/scanning preparation. @default 'sigil' */
  variant?: 'sigil' | 'forge';
};
