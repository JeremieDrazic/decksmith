import { useEffect, type RefObject } from 'react';
import type { SmokeStyle } from '../card-browser.types';
import type { useMistRenderer } from '../use-mist-renderer/use-mist-renderer';
/** Reads the rendered mana colors and synchronizes the active target with the GPU renderer. */
export function useMistTarget({
  firstRef,
  secondRef,
  renderer,
  target,
  colors,
  reduced,
  smokeStyle,
}: {
  firstRef: RefObject<HTMLSpanElement | null>;
  secondRef: RefObject<HTMLSpanElement | null>;
  renderer: ReturnType<typeof useMistRenderer>;
  target: HTMLElement | null;
  colors: readonly string[];
  reduced: boolean;
  smokeStyle: SmokeStyle;
}) {
  useEffect(() => {
    if (!firstRef.current || !secondRef.current) return;
    const readColor = (element: HTMLElement) =>
      new Float32Array(
        (getComputedStyle(element).color.match(/[\d.]+/g) ?? [])
          .slice(0, 3)
          .map((value) => Number(value) / 255)
      );
    renderer.current?.update(
      target,
      readColor(firstRef.current),
      readColor(secondRef.current),
      { incense: 0, mist: 1, arcane: 2 }[smokeStyle]
    );
  }, [target, colors, reduced, smokeStyle, firstRef, secondRef, renderer]);
}
