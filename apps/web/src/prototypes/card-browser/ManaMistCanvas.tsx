import { useMistRenderer } from './use-mist-renderer/use-mist-renderer';
import { useMistTarget } from './use-mist-target/use-mist-target';
import { useRef } from 'react';

import { usePrefersReducedMotion } from '@decksmith/web-ui';

import type { SmokeStyle } from './card-browser.types';

const MANA_TEXT: Record<string, string> = {
  W: 'text-mtg-white',
  U: 'text-mtg-blue',
  B: 'text-mtg-black',
  R: 'text-mtg-red',
  G: 'text-mtg-green',
  C: 'text-mtg-colorless',
  multi: 'text-mtg-multi',
};
/** One reusable, low-resolution WebGL atmosphere per result view; idle and reduced motion draw nothing. */
export function ManaMistCanvas({
  target,
  colors,
  smokeStyle = 'incense',
}: {
  target: HTMLElement | null;
  colors: readonly string[];
  smokeStyle?: SmokeStyle;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const firstRef = useRef<HTMLSpanElement>(null);
  const secondRef = useRef<HTMLSpanElement>(null);
  const reduced = usePrefersReducedMotion();
  const renderer = useMistRenderer(canvasRef, reduced);
  useMistTarget({ firstRef, secondRef, renderer, target, colors, reduced, smokeStyle });
  const first = colors.length > 2 ? 'multi' : (colors.at(0) ?? 'C');
  const second = colors.length > 2 ? 'multi' : (colors.at(1) ?? first);
  return (
    <>
      <span
        ref={firstRef}
        aria-hidden="true"
        className={`hidden ${MANA_TEXT[first] ?? MANA_TEXT['C'] ?? ''}`}
      />
      <span
        ref={secondRef}
        aria-hidden="true"
        className={`hidden ${MANA_TEXT[second] ?? MANA_TEXT['C'] ?? ''}`}
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute -z-10 rounded-surface"
      />
    </>
  );
}
