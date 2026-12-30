import { noop } from '@decksmith/utils';
import { afterEach, describe, expect, it, vi } from 'vitest';

const { fetchSetIcon, parseSetIcon } = vi.hoisted(() => ({
  fetchSetIcon: vi.fn(),
  parseSetIcon: vi.fn(),
}));
vi.mock('@decksmith/scryfall', () => ({ fetchSetIcon, parseSetIcon }));

import { fetchIcons } from './fetch-icons.js';

const ICON = { viewBox: '0 0 1 1', paths: [{ d: 'M0 0z', evenOdd: false }] };

afterEach(() => {
  vi.clearAllMocks();
});

describe('fetchIcons', () => {
  it('maps each URI to its parsed icon', async () => {
    fetchSetIcon.mockResolvedValue('<svg/>');
    parseSetIcon.mockReturnValue(ICON);
    const icons = await fetchIcons(['a', 'b']);
    expect([...icons]).toEqual([
      ['a', ICON],
      ['b', ICON],
    ]);
  });

  it('maps a failed download to null without failing the others', async () => {
    vi.spyOn(console, 'warn').mockImplementation(noop);
    fetchSetIcon.mockRejectedValueOnce(new Error('503')).mockResolvedValueOnce('<svg/>');
    parseSetIcon.mockReturnValue(ICON);
    const icons = await fetchIcons(['a', 'b']);
    expect(icons.get('a')).toBeNull();
    expect(icons.get('b')).toEqual(ICON);
  });

  it('keeps null for an icon the parser rejects', async () => {
    fetchSetIcon.mockResolvedValue('<svg/>');
    parseSetIcon.mockReturnValue(null);
    const icons = await fetchIcons(['a']);
    expect(icons.get('a')).toBeNull();
  });
});
