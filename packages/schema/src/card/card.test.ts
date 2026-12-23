import { describe, expect, it } from 'vitest';

import { CardSearchPrintSchema, CardSearchResultSchema } from './card.js';

const PRINT = {
  id: '11111111-1111-4111-8111-111111111111',
  setCode: 'neo',
  setName: 'Kamigawa: Neon Dynasty',
  collectorNumber: '162',
  rarity: 'rare' as const,
  eur: '1.50',
};

const RESULT = {
  oracleId: '22222222-2222-4222-8222-222222222222',
  name: 'Lightning Bolt',
  manaCost: '{R}',
  typeLine: 'Instant',
  colors: ['R' as const],
  cmc: 1,
  imageUrl: 'https://img.example/bolt.jpg',
  print: PRINT,
};

describe('CardSearchPrintSchema', () => {
  it('accepts a displayed-print projection', () => {
    expect(CardSearchPrintSchema.parse(PRINT)).toEqual(PRINT);
  });

  it('allows a null set name and null price (unbackfilled / unknown)', () => {
    const sparse = { ...PRINT, setName: null, eur: null };
    expect(CardSearchPrintSchema.parse(sparse)).toEqual(sparse);
  });

  it('rejects an unknown rarity', () => {
    expect(CardSearchPrintSchema.safeParse({ ...PRINT, rarity: 'legendary' }).success).toBe(false);
  });
});

describe('CardSearchResultSchema', () => {
  it('parses a grid result with its displayed print', () => {
    expect(CardSearchResultSchema.parse(RESULT).print).toEqual(PRINT);
  });

  it('allows a null print and null image (e.g. the autocomplete dropdown)', () => {
    const bare = { ...RESULT, imageUrl: null, print: null };
    expect(CardSearchResultSchema.parse(bare).print).toBeNull();
  });

  it('rejects a missing print field (present but incomplete)', () => {
    const { rarity: _rarity, ...incompletePrint } = PRINT;
    expect(CardSearchResultSchema.safeParse({ ...RESULT, print: incompletePrint }).success).toBe(
      false
    );
  });
});
