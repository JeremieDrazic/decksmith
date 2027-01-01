import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@decksmith/db', () => import('../../__mocks__/db.js'));

import { prisma } from '@decksmith/db';

import { isServiceError } from '../../errors.js';

import { getCardSetSymbol } from './card-set-symbol.js';
import { toSymbolVersion } from './to-symbol-version.js';

const SOURCE = 'https://svgs.scryfall.io/sets/dsk.svg?1727668800';
const ROW = {
  iconViewBox: '0 0 32 32',
  iconPaths: [{ d: 'M0 0h32v32z', evenOdd: true }],
  iconSourceUri: SOURCE,
};

/** The code of the error `getCardSetSymbol` rejects with. */
async function rejectionCode(): Promise<string | null> {
  try {
    await getCardSetSymbol('dsk');
    return null;
  } catch (error) {
    return isServiceError(error) ? error.code : 'NOT_A_SERVICE_ERROR';
  }
}

beforeEach(() => {
  vi.resetAllMocks();
});

describe('getCardSetSymbol', () => {
  it('returns the stored symbol with the version the sets list gives', async () => {
    vi.mocked(prisma.mtgSet.findUnique).mockResolvedValue(ROW as never);

    const symbol = await getCardSetSymbol('dsk');

    expect(prisma.mtgSet.findUnique).toHaveBeenCalledWith({
      where: { code: 'dsk' },
      select: { iconViewBox: true, iconPaths: true, iconSourceUri: true },
    });
    expect(symbol).toEqual({
      viewBox: '0 0 32 32',
      paths: [{ d: 'M0 0h32v32z', evenOdd: true }],
      version: toSymbolVersion(SOURCE),
    });
  });

  it('rejects an unknown set', async () => {
    vi.mocked(prisma.mtgSet.findUnique).mockResolvedValue(null);

    expect(await rejectionCode()).toBe('SET_SYMBOL_NOT_FOUND');
  });

  it('rejects a set recorded without a symbol', async () => {
    vi.mocked(prisma.mtgSet.findUnique).mockResolvedValue({
      iconViewBox: null,
      iconPaths: [],
      iconSourceUri: null,
    } as never);

    expect(await rejectionCode()).toBe('SET_SYMBOL_NOT_FOUND');
  });

  it('rejects a malformed stored symbol instead of returning it', async () => {
    vi.mocked(prisma.mtgSet.findUnique).mockResolvedValue({
      ...ROW,
      iconPaths: { not: 'an array' },
    } as never);

    expect(await rejectionCode()).toBe('SET_SYMBOL_NOT_FOUND');
  });
});
