import { useDocumentVisibility } from '../../hooks/use-document-visibility/use-document-visibility';
import { cn } from '../../lib/cn';
import { ManaIcon } from '../../mtg/ManaIcon/ManaIcon';
import { SPINNER_SIZE } from './spinner-size-map';
import type { SpinnerProps } from './spinner.types';

import './Spinner.css';

const MANA_ORDER = ['w', 'u', 'b', 'r', 'g'] as const;

/**
 * Decorative WUBRG flipbook driven by CSS. Pauses when inactive or the tab is hidden;
 * reduced motion displays a static glyph. Announce loading on the owning region.
 *
 * @example
 * <Spinner size="sm" />
 */
export function Spinner({ size = 'md', playing = true, className }: SpinnerProps) {
  const visible = useDocumentVisibility();

  return (
    <span
      data-slot="spinner"
      data-playing={playing && visible}
      aria-hidden="true"
      className={cn('inline-grid shrink-0 align-middle', SPINNER_SIZE[size], className)}
    >
      {MANA_ORDER.map((symbol) => (
        <ManaIcon key={symbol} symbol={symbol} className="col-start-1 row-start-1 size-full" />
      ))}
    </span>
  );
}
