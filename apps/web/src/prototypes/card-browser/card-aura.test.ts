import { describe, expect, it } from 'vitest';

import { cardAura } from './card-aura';

describe('decorative card aura', () => {
  it('uses the card colour and blends two colours without changing content colours', () => {
    expect(cardAura(['G'])).toBe('from-mtg-green/20 via-mtg-green/5 to-transparent');
    expect(cardAura(['G', 'U'])).toBe('from-mtg-green/20 via-mtg-blue/5 to-transparent');
  });
  it('provides a stronger ribbon while preserving both mana colours', () => {
    expect(cardAura(['G', 'U'], 'ribbon')).toBe('from-mtg-green/50 via-mtg-blue/20 to-transparent');
  });
  it('uses opaque mana stops for the separator without strengthening the smoke', () => {
    expect(cardAura(['G', 'U'], 'line')).toBe('from-mtg-green via-mtg-blue to-transparent');
  });
  it('uses a neutral tint for colourless or unrecognised values', () => {
    expect(cardAura([])).toBe('from-mtg-colorless/20 via-mtg-colorless/5 to-transparent');
    expect(cardAura(['unknown'])).toBe(cardAura([]));
  });
  it('keeps three or more colours restrained with a single multicolour tint', () => {
    expect(cardAura(['W', 'U', 'G'])).toBe('from-mtg-multi/20 via-mtg-multi/5 to-transparent');
  });
});

it('mobile panels keep a mana tint through the trailing edge', () => {
  expect(cardAura(['G'], 'panel')).toBe('from-mtg-green/30 via-mtg-green/15 to-mtg-green/5');
  expect(cardAura(['G', 'U'], 'panel')).toContain('to-mtg-blue/5');
  expect(cardAura([], 'panel')).toContain('to-mtg-colorless/15');
  expect(cardAura(['W', 'U', 'G'], 'panel')).toContain('to-mtg-multi/5');
});
