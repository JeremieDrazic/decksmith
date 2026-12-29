import { cva } from 'class-variance-authority';
import { cn } from '../../lib/cn';
import { ICON_SIZE } from '../../lib/sizing/icon-size';
import { ManaIcon } from '../ManaIcon/ManaIcon';
import { HYBRID_DEFS } from '../ManaIcon/hybrid-defs';
import { HybridManaSymbol } from './HybridManaSymbol';

export type ManaSymbolProps = {
  /** MTG symbol: w/u/b/r/g/c/x, hybrid (wu/br/wp…), generic number (0–20),
   *  or special (s/e/tap/untap/half) */
  symbol: string | number;
  /**
   * `xs` (14px) is for a pip set beside 12px text, such as in a `sm` filter chip: a filled disc
   * reads larger than a line icon of the same box, so it sits one step below the 16px icons.
   */
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
};

type SymbolConfig = {
  bg: string;
  text: string;
  label: string;
};

// satisfies preserves literal object type — .c is SymbolConfig, not SymbolConfig | undefined
const SYMBOL_MAP = {
  w: { bg: 'bg-mtg-white', text: 'text-mtg-white-fg', label: 'White' },
  u: { bg: 'bg-mtg-blue', text: 'text-mtg-blue-fg', label: 'Blue' },
  b: { bg: 'bg-mtg-black', text: 'text-mtg-black-fg', label: 'Black' },
  r: { bg: 'bg-mtg-red', text: 'text-mtg-red-fg', label: 'Red' },
  g: { bg: 'bg-mtg-green', text: 'text-mtg-green-fg', label: 'Green' },
  c: { bg: 'bg-mtg-colorless', text: 'text-mtg-colorless-fg', label: 'Colorless' },
  x: { bg: 'bg-mtg-colorless', text: 'text-mtg-colorless-fg', label: 'X' },
  multi: { bg: 'bg-mtg-multi', text: 'text-mtg-multi-fg', label: 'Multicolor' },
} satisfies Record<string, SymbolConfig>;

// Glyph sizes — intentionally smaller than the pip so the colored background shows (~65%):
// 9 / 10 / 13 / 16px. A size *class*, not the width/height attributes: a control's icon rule
// (`[&_svg:not([class*="size-"])]:size-3`, CONTROL_TEXT / ICON_INLINE) resizes any svg without
// one, which blew the glyph up to the pip's edge inside a button (a filter chip).
const GLYPH_SIZE = { xs: 'size-2.25', sm: 'size-2.5', md: 'size-3.25', lg: 'size-4' } as const;

const pip = cva(
  'inline-flex items-center justify-center rounded-badge flex-none overflow-hidden [box-shadow:var(--shadow-pip)]',
  {
    variants: {
      size: {
        xs: ICON_SIZE.xs,
        sm: ICON_SIZE.sm,
        md: ICON_SIZE.md,
        lg: ICON_SIZE.lg,
      },
    },
    defaultVariants: { size: 'md' },
  }
);

export function ManaSymbol({ symbol, size = 'md', className }: ManaSymbolProps) {
  const sourceKey = String(symbol).toLowerCase();
  const key =
    sourceKey === 't' ? 'tap' : sourceKey === 'q' ? 'untap' : sourceKey.replaceAll('/', '');

  const hybridDef = HYBRID_DEFS[key as keyof typeof HYBRID_DEFS];
  if (hybridDef !== undefined) {
    return <HybridManaSymbol def={hybridDef} size={size} className={className} />;
  }

  const isGeneric = /^\d+$/.test(key);
  const cfg: SymbolConfig = isGeneric
    ? { bg: 'bg-mtg-colorless', text: 'text-mtg-colorless-fg', label: `${key} generic mana` }
    : (SYMBOL_MAP[key as keyof typeof SYMBOL_MAP] ?? SYMBOL_MAP.c);

  return (
    <span
      role="img"
      aria-label={isGeneric ? cfg.label : `{${sourceKey.toUpperCase()}}`}
      className={cn(pip({ size }), cfg.bg, cfg.text, className)}
    >
      <ManaIcon symbol={key} className={GLYPH_SIZE[size]} />
    </span>
  );
}
