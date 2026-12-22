import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useCardTexture } from './use-card-texture';

const loads = vi.hoisted(
  () =>
    [] as {
      onLoad: (texture: unknown) => void;
      onError: () => void;
      texture: { dispose: ReturnType<typeof vi.fn> };
    }[]
);
vi.mock('three', () => ({
  TextureLoader: class {
    load(
      _url: string,
      onLoad: (texture: unknown) => void,
      _progress: unknown,
      onError: () => void
    ) {
      const texture = { dispose: vi.fn() };
      loads.push({ onLoad, onError, texture });
      return texture;
    }
  },
}));
function Probe() {
  const result = useCardTexture('test-image');
  return <span>{result.error ? 'failed' : result.texture ? 'loaded' : 'loading'}</span>;
}
let root: ReturnType<typeof createRoot> | undefined;
afterEach(async () => {
  await act(async () => root?.unmount());
  root = undefined;
  loads.length = 0;
  document.body.replaceChildren();
});
async function mount() {
  const host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  await act(async () => root?.render(<Probe />));
  return host;
}
describe('useCardTexture ownership', () => {
  it('loads one owned texture and disposes it when closing', async () => {
    const host = await mount();
    const load = loads[0];
    await act(async () => load?.onLoad(load.texture));
    expect(host.textContent).toBe('loaded');
    await act(async () => root?.unmount());
    root = undefined;
    expect(load?.texture.dispose).toHaveBeenCalled();
  });
  it('disposes even when closed before the load completes and ignores its late callback', async () => {
    const host = await mount();
    const load = loads[0];
    await act(async () => root?.unmount());
    root = undefined;
    await act(async () => load?.onLoad(load.texture));
    expect(host.textContent).toBe('');
    expect(load?.texture.dispose).toHaveBeenCalled();
  });
  it('reports a failed load and releases the failed texture on close', async () => {
    const host = await mount();
    const load = loads[0];
    await act(async () => load?.onError());
    expect(host.textContent).toBe('failed');
    await act(async () => root?.unmount());
    root = undefined;
    expect(load?.texture.dispose).toHaveBeenCalled();
  });
});
