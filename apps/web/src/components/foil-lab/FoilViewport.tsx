import { Component, lazy, Suspense, useCallback, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Dispatch, ReactNode } from 'react';
import { Text, useMediaQuery, usePrefersReducedMotion } from '@decksmith/web-ui';
import { FOIL_LAB } from './foil-lab-config';
import type { FoilAction, FoilState, FoilReference } from './foil-lab.types';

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
  reference,
  interaction = 'drag',
  finishLabel,
}: {
  state: FoilState;
  reference?: FoilReference;
  interaction?: 'drag' | 'hover';
  finishLabel?: string;
  dispatch: Dispatch<FoilAction>;
  staticOnly?: boolean;
}) {
  const { t } = useTranslation('common');
  const [failed, setFailed] = useState(false);
  const handleFailure = useCallback(() => setFailed(true), []);
  const [ready, setReady] = useState(false);
  const drag = useRef<{ pointer: number; x: number; y: number; yaw: number; pitch: number } | null>(
    null
  );
  const instructions = useId();
  const sample: FoilReference = reference ?? FOIL_LAB.samples[state.sample];
  const finePointer = useMediaQuery('(hover: hover) and (pointer: fine)');
  const reducedMotion = usePrefersReducedMotion();
  const hover = interaction === 'hover' && finePointer && !reducedMotion;
  const fallback = (
    <Text
      as="p"
      size="sm"
      tone="muted"
      className="absolute inset-x-4 bottom-5 text-center"
      role="status"
    >
      {t('viewer.failure')}
    </Text>
  );

  return (
    <div className="relative min-w-0 bg-surface-raised/40">
      <div
        role="group"
        aria-label={t('viewer.inspectName', { name: sample.name })}
        aria-describedby={instructions}
        className="relative h-[32rem] touch-pan-y overflow-hidden select-none sm:h-[39rem]"
        onPointerDown={(event) => {
          if (hover || failed || staticOnly || !event.isPrimary || event.button !== 0) return;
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
          if (hover && ready && !failed && event.pointerType !== 'touch') {
            const bounds = event.currentTarget.getBoundingClientRect();
            dispatch({
              type: 'adjust',
              key: 'yaw',
              value: ((event.clientX - bounds.left) / bounds.width - 0.5) * 36,
            });
            dispatch({
              type: 'adjust',
              key: 'pitch',
              value: ((event.clientY - bounds.top) / bounds.height - 0.5) * 24,
            });
            return;
          }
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
        onPointerLeave={() => {
          if (hover) {
            dispatch({ type: 'adjust', key: 'yaw', value: FOIL_LAB.defaults.yaw });
            dispatch({ type: 'adjust', key: 'pitch', value: FOIL_LAB.defaults.pitch });
          }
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
            src={sample.fallbackImage ?? sample.image}
            alt=""
            className="max-h-full max-w-full rounded-surface object-contain shadow-overlay"
            draggable={false}
          />
        </div>
        {staticOnly || failed ? (
          fallback
        ) : (
          <RenderBoundary fallback={fallback} onFailure={handleFailure}>
            <Suspense fallback={null}>
              <div className="absolute inset-0">
                <FoilScene
                  state={state}
                  reference={reference}
                  onFailure={handleFailure}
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
            {t('viewer.loading')}
          </Text>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle px-5 py-4">
        <Text id={instructions} size="sm" tone="muted">
          {hover ? t('viewer.hoverInstructions') : t('viewer.instructions')}
        </Text>
        <Text size="sm" weight="medium" aria-live="polite">
          {state.comparing
            ? t('viewer.nonfoilComparison')
            : (finishLabel ?? FOIL_LAB.finishes[state.finish].label)}
        </Text>
      </div>
    </div>
  );
}
