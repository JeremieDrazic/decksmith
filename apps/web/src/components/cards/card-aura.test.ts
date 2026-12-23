import { describe, expect, it } from 'vitest';

import { cardAura } from './card-aura';

describe('decorative card aura', () => {
  it('fades a single colour from strong to faint', () => {
    expect(cardAura(['G'])).toBe('from-mtg-green/40 via-mtg-green/20 to-mtg-green/10');
  });

  it('blends two colours so both read, corner to corner', () => {
    expect(cardAura(['G', 'U'])).toBe('from-mtg-green/40 to-mtg-blue/42');
  });

  it('spans three colours across the diagonal', () => {
    expect(cardAura(['R', 'G', 'U'])).toBe('from-mtg-red/40 via-mtg-green/30 to-mtg-blue/42');
  });

  it('uses the neutral tint for colourless or unrecognised values', () => {
    expect(cardAura([])).toBe('from-mtg-colorless/40 via-mtg-colorless/24 to-mtg-colorless/14');
    expect(cardAura(['unknown'])).toBe(cardAura([]));
  });

  it('falls back to a single gold tint beyond three colours', () => {
    expect(cardAura(['W', 'U', 'B', 'R'])).toBe(
      'from-mtg-multi/40 via-mtg-multi/25 to-mtg-multi/12'
    );
    expect(cardAura(['W', 'U', 'B', 'R', 'G'])).toContain('mtg-multi');
  });
});
