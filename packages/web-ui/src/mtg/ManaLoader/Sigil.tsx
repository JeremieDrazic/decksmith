import { useDocumentVisibility } from '../../hooks/use-document-visibility/use-document-visibility';
import { Spinner } from '../../ui/Spinner/Spinner';
import { cn } from '../../lib/cn';
import { MANA_LOADER_SIZE } from './mana-loader-size-map';
import type { ManaLoaderVisualProps } from './mana-loader.types';

import './Sigil.css';

const SIGIL_CENTER = 120;
const MARKER_TRACK_RADIUS = 99;
const MANA_MARKERS = [
  { mana: 'w', fill: 'fill-mtg-white' },
  { mana: 'u', fill: 'fill-mtg-blue' },
  { mana: 'b', fill: 'fill-mtg-black' },
  { mana: 'r', fill: 'fill-mtg-red' },
  { mana: 'g', fill: 'fill-mtg-green' },
] as const;

/**
 * Decorative workspace-loading composition with a synchronized mana flipbook.
 * The owning region supplies status text and loading semantics.
 */
export function Sigil({ size = 'md', playing = true }: ManaLoaderVisualProps) {
  const visible = useDocumentVisibility();
  const active = playing && visible;

  return (
    <div
      data-slot="mana-sigil"
      data-playing={active}
      aria-hidden="true"
      className={cn('relative grid place-items-center text-accent-text', MANA_LOADER_SIZE[size])}
    >
      <svg viewBox="0 0 240 240" focusable="false" className="absolute inset-0 size-full">
        <g className="fill-none stroke-current" strokeWidth="0.8" opacity="0.48">
          <g data-slot="sigil-outer">
            <circle cx="120" cy="120" r="91" strokeDasharray="9 10 2 10" />
            <circle
              data-slot="sigil-marker-track"
              cx={SIGIL_CENTER}
              cy={SIGIL_CENTER}
              r={MARKER_TRACK_RADIUS}
              opacity="0.45"
            />
            <path d="M120 16v8M224 120h-8M120 224v-8M16 120h8" />
          </g>
          <g data-slot="sigil-inner">
            <circle cx="120" cy="120" r="72" strokeDasharray="9 10 2 10" />
          </g>
          <circle cx="120" cy="120" r="56" />
        </g>
        <g data-slot="sigil-markers" className="stroke-text-muted" strokeWidth="0.9">
          {MANA_MARKERS.map((marker, index) => (
            <circle
              key={marker.mana}
              data-mana={marker.mana}
              cx={SIGIL_CENTER}
              cy={SIGIL_CENTER - MARKER_TRACK_RADIUS}
              r="4"
              transform={`rotate(${(index * 360) / MANA_MARKERS.length} ${SIGIL_CENTER} ${SIGIL_CENTER})`}
              className={marker.fill}
            />
          ))}
        </g>
        <g data-slot="sigil-active-markers" className="stroke-current" strokeWidth="0.9">
          {MANA_MARKERS.map((marker, index) => (
            <circle
              key={marker.mana}
              data-mana={marker.mana}
              cx={SIGIL_CENTER}
              cy={SIGIL_CENTER - MARKER_TRACK_RADIUS}
              r="5"
              transform={`rotate(${(index * 360) / MANA_MARKERS.length} ${SIGIL_CENTER} ${SIGIL_CENTER})`}
              className={marker.fill}
            />
          ))}
        </g>
      </svg>
      <div className="relative size-1/4">
        <Spinner size="full" playing={active} />
      </div>
    </div>
  );
}
