import '../../i18n';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FOIL_LAB } from './foil-lab-config';
import { FoilViewport } from './FoilViewport';

vi.mock('./FoilScene', () => ({
  FoilScene: () => {
    throw new Error('Texture failed to load');
  },
}));

beforeEach(() => {
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }))
  );
});
const roots: ReturnType<typeof createRoot>[] = [];
afterEach(async () => {
  await act(async () => {
    for (const root of roots) root.unmount();
  });
  roots.length = 0;
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('FoilViewport error recovery', () => {
  it('replaces loading with one error status and reveals the static image on a renderer error', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const host = document.createElement('div');
    document.body.append(host);
    const root = createRoot(host);
    roots.push(root);
    await act(async () => {
      root.render(<FoilViewport state={FOIL_LAB.defaults} dispatch={vi.fn()} />);
      await new Promise((resolve) => setTimeout(resolve, 50));
    });
    const status = host.querySelectorAll('[role="status"]');
    expect(status).toHaveLength(1);
    expect(status[0]?.textContent).toContain('static reference');
    expect(host.textContent).not.toContain('Loading');
    expect(host.querySelector('img')?.parentElement?.classList.contains('hidden')).toBe(false);
  });
  it('does not attempt WebGL in the explicit static fallback', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const root = createRoot(host);
    roots.push(root);
    await act(async () => {
      root.render(<FoilViewport state={FOIL_LAB.defaults} dispatch={vi.fn()} staticOnly />);
    });
    expect(host.querySelectorAll('[role="status"]')).toHaveLength(1);
    expect(host.textContent).not.toContain('Loading');
    expect(host.querySelector('img')?.getAttribute('src')).toContain('breeding-pool');
  });
});
