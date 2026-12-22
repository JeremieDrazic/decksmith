import { Component, lazy, Suspense, useId, useRef, useState } from 'react';
import type { Dispatch, ReactNode } from 'react';
import { Text } from '@decksmith/web-ui';
import { FOIL_LAB } from './foil-lab-config';
import type { FoilAction, FoilState } from './foil-lab.types';

const FoilScene = lazy(() =>
  import('./FoilScene').then((module) => ({ default: module.FoilScene }))
);

class RenderBoundary extends Component<
  { children: ReactNode; fallback: ReactNode; onFailure: () => void },
  { failed: boolean }
> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override componentDidCatch() {
    this.props.onFailure();
  }
  override render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/** Drag-to-inspect viewport, with a static reference retained during loading and GPU failures. */
export function FoilViewport({
  state,
  dispatch,
  staticOnly = false,
}: {
  state: FoilState;
  dispatch: Dispatch<FoilAction>;
  staticOnly?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const drag = useRef<{ pointer: number; x: number; y: number; yaw: number; pitch: number } | null>(
    null
  );
  const instructions = useId();
  const sample = FOIL_LAB.samples[state.sample];
  const fallback = (
    <Text
      as="p"
      size="sm"
      tone="muted"
      className="absolute inset-x-4 bottom-5 text-center"
      role="status"
    >
      3D is unavailable. The static reference is shown; reload to try again.
    </Text>
  );

  return (
    <div className="relative min-w-0 bg-surface-raised/40">
      <div
        role="group"
        aria-label={`Inspect ${sample.name}`}
        aria-describedby={instructions}
        className="relative h-[32rem] touch-pan-y overflow-hidden select-none sm:h-[39rem]"
        onPointerDown={(event) => {
          if (failed || staticOnly || !event.isPrimary || event.button !== 0) return;
          // Touch keeps vertical page scrolling; sliders offer the same precise controls.
          if (event.pointerType === 'touch') return;
          drag.current = {
            pointer: event.pointerId,
            x: event.clientX,
            y: event.clientY,
            yaw: state.yaw,
            pitch: state.pitch,
          };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          const start = drag.current;
          if (!start || start.pointer !== event.pointerId) return;
          dispatch({
            type: 'adjust',
            key: 'yaw',
            value: start.yaw + (event.clientX - start.x) * 0.25,
          });
          dispatch({
            type: 'adjust',
            key: 'pitch',
            value: start.pitch + (event.clientY - start.y) * 0.25,
          });
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
      >
        <div
          className={
            ready && !failed ? 'hidden' : 'absolute inset-0 flex items-center justify-center p-16'
          }
          aria-hidden="true"
        >
          <img
            src={sample.image}
            alt=""
            className="max-h-full max-w-full rounded-surface object-contain shadow-overlay"
            draggable={false}
          />
        </div>
        {staticOnly || failed ? (
          fallback
        ) : (
          <RenderBoundary fallback={fallback} onFailure={() => setFailed(true)}>
            <Suspense fallback={null}>
              <div className="absolute inset-0">
                <FoilScene
                  state={state}
                  onFailure={() => setFailed(true)}
                  onReady={() => {
                    if (!ready) setReady(true);
                  }}
                />
              </div>
            </Suspense>
          </RenderBoundary>
        )}
        {!ready && !failed && !staticOnly ? (
          <Text
            role="status"
            className="absolute inset-x-4 bottom-5 text-center"
            size="sm"
            tone="muted"
          >
            Loading the 3D card…
          </Text>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle px-5 py-4">
        <Text id={instructions} size="sm" tone="muted">
          Drag to turn the card. Use Turn and Tilt on touch or keyboard.
        </Text>
        <Text size="sm" weight="medium" aria-live="polite">
          {state.comparing ? 'Nonfoil comparison' : FOIL_LAB.finishes[state.finish].label}
        </Text>
      </div>
    </div>
  );
}
