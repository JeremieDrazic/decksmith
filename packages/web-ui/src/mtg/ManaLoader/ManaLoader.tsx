import { Forge } from './Forge';
import type { ManaLoaderProps } from './mana-loader.types';
import { Sigil } from './Sigil';

const COMPOSITIONS = { sigil: Sigil, forge: Forge } as const;

/**
 * Decorative loading indicator. The owning region supplies localized status and loading semantics;
 * use a content skeleton when the expected page structure is known.
 */
export function ManaLoader({ variant = 'sigil', ...props }: ManaLoaderProps) {
  const Composition = COMPOSITIONS[variant];
  return <Composition {...props} />;
}
