import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach } from 'vitest';
const cleanups = new Set<() => void>();
afterEach(() => {
  for (const cleanup of cleanups) cleanup();
});
/** Mounts a local prototype hook with React's own test APIs and deterministic cleanup. */
export function renderPrototypeHook<T, P = undefined>(
  useValue: (props: P) => T,
  options?: { initialProps: P }
) {
  let props = options?.initialProps as P;
  let current: T;
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  function Harness() {
    current = useValue(props);
    return null;
  }
  act(() => root.render(<Harness />));
  function unmount() {
    act(() => root.unmount());
    container.remove();
    cleanups.delete(unmount);
  }
  cleanups.add(unmount);
  return {
    result: {
      get current() {
        return current;
      },
    },
    rerender(next: P) {
      props = next;
      act(() => root.render(<Harness />));
    },
    unmount,
  };
}
