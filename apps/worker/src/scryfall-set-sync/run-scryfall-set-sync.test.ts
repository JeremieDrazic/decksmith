import { noop } from '@decksmith/utils';
import { describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  getSets: vi.fn(),
  readStoredIcons: vi.fn(),
  fetchIcons: vi.fn(),
  bulkUpsertSets: vi.fn(),
  refreshCardVocabularies: vi.fn(),
}));
vi.mock('@decksmith/db', () => ({ refreshCardVocabularies: mocks.refreshCardVocabularies }));
vi.mock('@decksmith/scryfall', () => ({ getSets: mocks.getSets }));
vi.mock('./read-stored-icons.js', () => ({ readStoredIcons: mocks.readStoredIcons }));
vi.mock('./fetch-icons.js', () => ({ fetchIcons: mocks.fetchIcons }));
vi.mock('./bulk-upsert-sets.js', () => ({ bulkUpsertSets: mocks.bulkUpsertSets }));

import { runScryfallSetSync } from './run-scryfall-set-sync.js';

const SET = {
  code: 'dsk',
  name: 'Duskmourn',
  setType: 'expansion',
  parentSetCode: null,
  releasedAt: null,
  iconSourceUri: 'https://x/dsk.svg?2',
};

describe('runScryfallSetSync', () => {
  it('fetches only the changed icons and upserts every set', async () => {
    vi.spyOn(console, 'info').mockImplementation(noop);
    mocks.getSets.mockResolvedValue([SET]);
    mocks.readStoredIcons.mockResolvedValue([
      { code: 'dsk', iconSourceUri: 'https://x/dsk.svg?1', iconViewBox: '0 0 1 1', iconPaths: [] },
    ]);
    const icon = { viewBox: '0 0 2 2', paths: [] };
    mocks.fetchIcons.mockResolvedValue(new Map([[SET.iconSourceUri, icon]]));

    expect(await runScryfallSetSync()).toEqual({ sets: 1, icons: 1 });
    expect(mocks.fetchIcons).toHaveBeenCalledWith([SET.iconSourceUri]);
    expect(mocks.bulkUpsertSets).toHaveBeenCalledWith([
      expect.objectContaining({
        code: 'dsk',
        iconViewBox: '0 0 2 2',
        iconSourceUri: SET.iconSourceUri,
      }),
    ]);
    // The edition list is precomputed with the set details: it is recomputed after the write.
    expect(mocks.refreshCardVocabularies).toHaveBeenCalledOnce();
    expect(mocks.bulkUpsertSets.mock.invocationCallOrder[0]).toBeLessThan(
      mocks.refreshCardVocabularies.mock.invocationCallOrder[0] ?? 0
    );
  });

  it('propagates a /sets failure without writing anything', async () => {
    mocks.bulkUpsertSets.mockClear();
    mocks.refreshCardVocabularies.mockClear();
    mocks.getSets.mockRejectedValue(new Error('Scryfall 503'));
    await expect(runScryfallSetSync()).rejects.toThrow('Scryfall 503');
    expect(mocks.bulkUpsertSets).not.toHaveBeenCalled();
    expect(mocks.refreshCardVocabularies).not.toHaveBeenCalled();
  });
});
