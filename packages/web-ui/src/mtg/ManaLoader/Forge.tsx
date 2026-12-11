import { useId } from 'react';

import { useDocumentVisibility } from '../../hooks/use-document-visibility/use-document-visibility';
import { Text } from '../../typography/Text/Text';
import { Spinner } from '../../ui/Spinner/Spinner';
import { cn } from '../../lib/cn';
import { MANA_LOADER_SIZE } from './mana-loader-size-map';
import type { ManaLoaderVisualProps } from './mana-loader.types';

import './Forge.css';

const GLYPH_SIZE = { sm: 'size-6.5', md: 'size-9.5', lg: 'size-15' } as const;
const STAGE_SIZE = 240;
const CARD_WIDTH = 122;
const CARD_HEIGHT = 212;
const CARD_LEFT = (STAGE_SIZE - CARD_WIDTH) / 2;
const CARD_TOP = (STAGE_SIZE - CARD_HEIGHT) / 2;
const WINDOW_LEFT = CARD_LEFT + 16;
const WINDOW_RIGHT = CARD_LEFT + CARD_WIDTH - 16;
const WINDOW_TOP = CARD_TOP + 29;
const WINDOW_BOTTOM = CARD_TOP + CARD_HEIGHT - 38;

/**
 * Decorative print-preparation composition with a glowing scan and mana flipbook.
 * The owning region supplies status text and loading semantics.
 */
export function Forge({ size = 'md', playing = true }: ManaLoaderVisualProps) {
  const scanGlowId = useId();
  const visible = useDocumentVisibility();
  const active = playing && visible;

  return (
    <div
      data-slot="mana-forge"
      data-playing={active}
      aria-hidden="true"
      className={cn('relative grid place-items-center text-accent-text', MANA_LOADER_SIZE[size])}
    >
      <svg
        viewBox={`0 0 ${STAGE_SIZE} ${STAGE_SIZE}`}
        focusable="false"
        className="absolute inset-0 size-full"
      >
        <defs>
          <filter id={scanGlowId} filterUnits="userSpaceOnUse" x="0" y="0" width="240" height="240">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>
        <rect
          data-slot="forge-frame"
          x={CARD_LEFT}
          y={CARD_TOP}
          width={CARD_WIDTH}
          height={CARD_HEIGHT}
          rx="9"
          className="fill-surface stroke-brand"
          strokeWidth="1.2"
        />
        <g className="fill-none stroke-current" strokeWidth="0.8">
          <rect
            x={CARD_LEFT + 6}
            y={CARD_TOP + 6}
            width={CARD_WIDTH - 12}
            height={CARD_HEIGHT - 12}
            rx="6"
            opacity="0.22"
          />
          <rect
            data-slot="forge-window"
            x={WINDOW_LEFT}
            y={WINDOW_TOP}
            width={WINDOW_RIGHT - WINDOW_LEFT}
            height={WINDOW_BOTTOM - WINDOW_TOP}
            rx="3"
            opacity="0.48"
          />
          <path
            d={`M${WINDOW_LEFT + 14} ${CARD_TOP + CARD_HEIGHT - 30}H${WINDOW_RIGHT - 14}`}
            opacity="0.22"
          />
        </g>
        <path
          d="M75 60V40q0-7 7-7h18M165 60V40q0-7-7-7h-18M75 170v28q0 7 7 7h18M165 170v28q0 7-7 7h-18"
          className="fill-none stroke-current"
          strokeWidth="1.3"
          strokeLinecap="round"
          opacity="0.74"
        />
        <g data-slot="forge-scan" className="fill-none stroke-current" strokeLinecap="round">
          <path
            data-slot="forge-scan-glow"
            d={`M${WINDOW_LEFT + 7} 112H${WINDOW_RIGHT - 7}`}
            strokeWidth="10"
            opacity="0.6"
            filter={`url(#${scanGlowId})`}
          />
          <path d={`M${WINDOW_LEFT + 7} 112H${WINDOW_RIGHT - 7}`} strokeWidth="1.2" opacity="0.9" />
        </g>
        <foreignObject x={WINDOW_LEFT} y="207" width={WINDOW_RIGHT - WINDOW_LEFT} height="12">
          <div
            data-slot="forge-signature"
            className="flex h-full items-center justify-center opacity-50"
          >
            <Text size="xs" weight="medium" tone="accent" className="tracking-wide">
              DECKSMITH
            </Text>
          </div>
        </foreignObject>
      </svg>
      <div className={cn('relative drop-shadow-accent', GLYPH_SIZE[size])}>
        <Spinner size="full" playing={active} />
      </div>
    </div>
  );
}
