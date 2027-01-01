import type { Page } from '@playwright/test';

/** What one interaction made React do. */
export type RenderCount = {
  /** Components that rendered again: they were on screen, and React ran them once more. */
  rerenders: number;
  /** Components that rendered for the first time (a popup opening, a chip appearing). */
  mounts: number;
  /** The re-renders by component name, most first. Names are minified in a production build. */
  byComponent: string;
};

/** What the counter keeps in the page between two reads. */
type CounterState = {
  recording: boolean;
  lastCommitAt: number;
  rerenders: Record<string, number>;
  mounts: number;
};

/** The page's global object, once {@link installRenderCounter} ran in it. */
type CounterHost = { __renderCounter: CounterState };

/** How long React must stay quiet before an interaction is counted as finished. */
const QUIET_MS = 500;

/**
 * Installs the render counter in the page. Call it before the first navigation.
 *
 * It registers as React's DevTools hook, which React calls after every commit, in a development
 * and in a production build alike. On each commit it walks the part of the tree React touched and
 * counts the components that did work: a fiber flagged `PerformedWork` rendered, and one with no
 * `alternate` rendered for the first time. This is the test React DevTools uses for its own
 * "did this component render" highlight.
 *
 * @param page - The Playwright page.
 */
export async function installRenderCounter(page: Page): Promise<void> {
  await page.addInitScript(() => {
    type Fiber = {
      type: unknown;
      flags: number;
      alternate: Fiber | null;
      child: Fiber | null;
      sibling: Fiber | null;
    };
    type Named = { displayName?: string; name?: string };
    type Wrapped = { render?: unknown; type?: unknown };

    /** React's `PerformedWork` flag: set on a component that rendered in this commit. */
    const PERFORMED_WORK = 1;

    const state: CounterState = { recording: false, lastCommitAt: 0, rerenders: {}, mounts: 0 };

    /** The name of a component fiber (function, class, memo or forwardRef); null for a DOM node. */
    const nameOf = (fiber: Fiber): string | null => {
      let type = fiber.type;
      // `memo(forwardRef(fn))` wraps twice: unwrap to the function that holds the name.
      for (let depth = 0; depth < 2 && typeof type === 'object' && type !== null; depth += 1) {
        const wrapped = type as Wrapped;
        type = wrapped.render ?? wrapped.type;
      }
      if (typeof type !== 'function') return null;
      const named = type as Named;
      const label = named.displayName ?? named.name ?? '';
      return label === '' ? 'Anonymous' : label;
    };

    const walk = (first: Fiber | null): void => {
      for (let fiber = first; fiber; fiber = fiber.sibling) {
        const name = nameOf(fiber);
        const previous = fiber.alternate;
        if (name !== null && previous === null) {
          state.mounts += 1;
        } else if (name !== null && (fiber.flags & PERFORMED_WORK) === PERFORMED_WORK) {
          state.rerenders[name] = (state.rerenders[name] ?? 0) + 1;
        }
        // A subtree React did not touch keeps the very same child: skip it. Its fibers still
        // carry the flags of the commit that last rendered them.
        if (previous === null || fiber.child !== previous.child) walk(fiber.child);
      }
    };

    // React calls every method below; only the commit is of interest here.
    Object.assign(globalThis, {
      __renderCounter: state,
      __REACT_DEVTOOLS_GLOBAL_HOOK__: {
        supportsFiber: true,
        renderers: new Map(),
        inject: () => 1,
        checkDCE: () => null,
        onCommitFiberUnmount: () => null,
        onPostCommitFiberRoot: () => null,
        onScheduleFiberRoot: () => null,
        setStrictMode: () => null,
        onCommitFiberRoot: (_renderer: number, root: { current: Fiber }) => {
          state.lastCommitAt = performance.now();
          if (state.recording) walk(root.current.child);
        },
      },
    });
  });
}

/**
 * Counts what React renders during one interaction.
 *
 * `act` performs the interaction and should end on an assertion of its visible result (the new
 * count, the new chip), so that a render waiting on the network is inside the measure. The count
 * stops once React has then been quiet for half a second.
 *
 * @param page - A page on which {@link installRenderCounter} ran before navigation.
 * @param act - The interaction to measure.
 * @returns The re-renders, the mounts, and the re-renders by component.
 */
export async function countRenders(page: Page, act: () => Promise<void>): Promise<RenderCount> {
  await page.evaluate(() => {
    const state = (globalThis as unknown as CounterHost).__renderCounter;
    state.rerenders = {};
    state.mounts = 0;
    state.recording = true;
  });
  await act();
  await page.waitForFunction((quietMs) => {
    const state = (globalThis as unknown as CounterHost).__renderCounter;
    return performance.now() - state.lastCommitAt > quietMs;
  }, QUIET_MS);
  const { rerenders, mounts } = await page.evaluate(() => {
    const state = (globalThis as unknown as CounterHost).__renderCounter;
    state.recording = false;
    return { rerenders: state.rerenders, mounts: state.mounts };
  });
  const sorted = Object.entries(rerenders).sort((a, b) => b[1] - a[1]);
  return {
    rerenders: sorted.reduce((sum, [, count]) => sum + count, 0),
    mounts,
    byComponent: sorted.map(([name, count]) => `${name}×${String(count)}`).join(' '),
  };
}
