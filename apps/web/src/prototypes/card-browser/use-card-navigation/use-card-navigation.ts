import { useEffect, useRef, type Dispatch, type SetStateAction } from 'react';
import { flushSync } from 'react-dom';
import type { PrototypeCard } from '../card-browser.types';
/** Synchronizes the browser view transition with DOM cleanup and result focus/scroll restoration. */
export function useCardNavigation(setSelected: Dispatch<SetStateAction<PrototypeCard | null>>) {
  const returnTarget = useRef<HTMLElement | null>(null);
  const scrollPosition = useRef(0);
  const activeTransition = useRef<ViewTransition | null>(null);
  useEffect(
    () => () => {
      activeTransition.current?.skipTransition();
    },
    []
  );
  function changeCard(
    next: PrototypeCard | null,
    source: HTMLElement | null,
    target: () => HTMLElement | null
  ) {
    activeTransition.current?.skipTransition();
    const update = () => {
      source?.classList.remove('card-flight');
      flushSync(() => setSelected(next));
      target()?.classList.add('card-flight');
      if (next) window.scrollTo({ top: 0 });
      else {
        returnTarget.current?.focus({ preventScroll: true });
        window.scrollTo({ top: scrollPosition.current });
      }
    };
    if (
      !source ||
      typeof document.startViewTransition !== 'function' ||
      globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      update();
      target()?.classList.remove('card-flight');
      return;
    }
    source.classList.add('card-flight');
    const transition = document.startViewTransition(update);
    activeTransition.current = transition;
    // Skipped transitions still update the DOM (hidden tab, overlapping input, unsupported capture).
    void transition.ready.catch(() => null);
    const cleanup = () => {
      if (activeTransition.current !== transition) return;
      source.classList.remove('card-flight');
      target()?.classList.remove('card-flight');
      activeTransition.current = null;
    };
    void transition.finished.then(cleanup, cleanup);
  }

  function openCard(card: PrototypeCard) {
    const trigger = document.querySelector<HTMLElement>(
      `[data-card-id="${CSS.escape(card.oracleId)}"]`
    );
    returnTarget.current = trigger;
    scrollPosition.current = window.scrollY;
    changeCard(card, trigger?.querySelector('img') ?? null, () =>
      document.querySelector('[data-card-detail-image]')
    );
  }

  function backToResults() {
    changeCard(
      null,
      returnTarget.current?.querySelector('img')
        ? document.querySelector('[data-card-detail-image]')
        : null,
      () => returnTarget.current?.querySelector('img') ?? null
    );
  }

  return { openCard, backToResults };
}
