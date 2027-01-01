import { cn } from '../../lib/cn';
import { ICON_SIZE } from '../../lib/sizing/icon-size';

/** A set symbol as data (ADR-0036): the shape the API returns for one set's symbol. */
export type SetSymbolIcon = {
  /** SVG viewBox, four numbers, e.g. "0 0 32 32". */
  viewBox: string;
  /** Each `<path>`'s data and whether it fills with the even-odd rule (holes in the symbol). */
  paths: { d: string; evenOdd: boolean }[];
};

/** The fallback's own square: the code is drawn in it, squeezed to fit, like a symbol. */
const FALLBACK_VIEWBOX = '0 0 32 32';

export type SetSymbolProps = {
  /** The set symbol, or `null` when there is none to draw: the set code is shown instead. */
  icon: SetSymbolIcon | null;
  /**
   * The symbol is on its way. The square stays empty until it arrives, so the code is not shown
   * for a moment and nothing moves. Ignored once `icon` is given. @default false
   */
  pending?: boolean;
  /** The set code (e.g. "dsk"), shown uppercased when there is no symbol. */
  code: string;
  /** Square size, from the shared icon scale. @default 'sm' */
  size?: keyof typeof ICON_SIZE;
  /**
   * Accessible name (usually the set name). Omit it when the name is already written beside the
   * symbol, as in a list: the symbol is then decorative.
   */
  label?: string;
  className?: string;
};

/**
 * An MTG set (edition) symbol, drawn from path data in the colour of the surrounding text, like
 * `ManaIcon` — readable in both themes, and free to take a rarity colour later. The symbol is
 * centred in a square of the icon scale, whatever its own aspect ratio, so a column of symbols
 * lines up. With no symbol it draws the set code in that square; the square is empty only while
 * the symbol is `pending`.
 */
export function SetSymbol({
  icon,
  pending = false,
  code,
  size = 'sm',
  label,
  className,
}: SetSymbolProps) {
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true };

  if (!icon && pending) {
    return (
      <svg
        data-slot="set-symbol"
        data-pending=""
        viewBox={FALLBACK_VIEWBOX}
        focusable="false"
        {...a11y}
        className={cn('inline-block flex-none', ICON_SIZE[size], className)}
      />
    );
  }

  if (!icon) {
    // Drawn in the same square as a symbol (not as a text run), so a column of symbols stays
    // aligned whatever the code's length: the text is stretched or squeezed to the square's width.
    return (
      <svg
        data-slot="set-symbol"
        viewBox={FALLBACK_VIEWBOX}
        focusable="false"
        {...a11y}
        className={cn('inline-block flex-none font-mono font-semibold', ICON_SIZE[size], className)}
      >
        <text
          x="16"
          y="16"
          textAnchor="middle"
          dominantBaseline="central"
          textLength="30"
          lengthAdjust="spacingAndGlyphs"
          fontSize="14"
          fill="currentColor"
        >
          {code.toUpperCase()}
        </text>
      </svg>
    );
  }

  return (
    <svg
      data-slot="set-symbol"
      viewBox={icon.viewBox}
      focusable="false"
      {...a11y}
      className={cn('inline-block flex-none', ICON_SIZE[size], className)}
    >
      {icon.paths.map((path, index) => (
        <path
          // Path data is static per symbol: the index is a stable key.
          // oxlint-disable-next-line react/no-array-index-key
          key={index}
          d={path.d}
          fill="currentColor"
          fillRule={path.evenOdd ? 'evenodd' : 'nonzero'}
        />
      ))}
    </svg>
  );
}
