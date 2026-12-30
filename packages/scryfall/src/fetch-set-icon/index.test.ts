import { afterEach, describe, expect, it, vi } from 'vitest';

import { fetchSetIcon } from './index.js';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('fetchSetIcon', () => {
  it('returns the SVG text', async () => {
    const svg = '<svg viewBox="0 0 10 10"><path d="M0 0h10"/></svg>';
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(svg)));

    await expect(fetchSetIcon('https://svgs.scryfall.io/sets/dsk.svg')).resolves.toBe(svg);
  });

  it('throws with the status when the response is not ok', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('gone', { status: 404 })));

    await expect(fetchSetIcon('https://svgs.scryfall.io/sets/zzz.svg')).rejects.toThrow('404');
  });

  it('rejects when the network fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('fetch failed')));

    await expect(fetchSetIcon('https://svgs.scryfall.io/sets/dsk.svg')).rejects.toThrow(
      'fetch failed'
    );
  });
});
