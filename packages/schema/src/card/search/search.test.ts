import { describe, expect, it } from 'vitest';

import { CardSearchQuerySchema, CardSortSchema } from './search.js';

describe('CardSearchQuerySchema', () => {
  it('applies page/limit defaults on an empty query', () => {
    const result = CardSearchQuerySchema.parse({});
    expect(result.page).toBe(1);
    expect(result.limit).toBe(20);
    expect(result.query).toBeUndefined();
  });

  it('trims query and rejects a blank one', () => {
    expect(CardSearchQuerySchema.parse({ query: '  bolt ' }).query).toBe('bolt');
    expect(CardSearchQuerySchema.safeParse({ query: '   ' }).success).toBe(false);
  });

  it('coerces numeric params from their string form', () => {
    const result = CardSearchQuerySchema.parse({ page: '3', limit: '50', cmcMin: '2' });
    expect(result.page).toBe(3);
    expect(result.limit).toBe(50);
    expect(result.cmcMin).toBe(2);
  });

  it('rejects a limit outside 1..100', () => {
    expect(CardSearchQuerySchema.safeParse({ limit: '200' }).success).toBe(false);
    expect(CardSearchQuerySchema.safeParse({ limit: '0' }).success).toBe(false);
  });

  it('parses colors from a comma-separated value, trimming and dropping empties', () => {
    expect(CardSearchQuerySchema.parse({ colors: 'R,U' }).colors).toEqual(['R', 'U']);
    expect(CardSearchQuerySchema.parse({ colors: 'R, U,' }).colors).toEqual(['R', 'U']);
  });

  it('rejects an unknown color', () => {
    expect(CardSearchQuerySchema.safeParse({ colors: 'R,X' }).success).toBe(false);
  });

  it('rejects an unknown rarity', () => {
    expect(CardSearchQuerySchema.safeParse({ rarities: 'rare,foo' }).success).toBe(false);
  });

  it('lowercases set codes to match stored values', () => {
    expect(CardSearchQuerySchema.parse({ sets: 'LEA,M11' }).sets).toEqual(['lea', 'm11']);
  });

  it('parses a comma-separated identity filter and rejects a non-colour', () => {
    expect(CardSearchQuerySchema.parse({ identity: 'R,G' }).identity).toEqual(['R', 'G']);
    expect(CardSearchQuerySchema.parse({ identity: 'C' }).identity).toEqual(['C']);
    expect(CardSearchQuerySchema.safeParse({ identity: 'R,Z' }).success).toBe(false);
  });

  it('parses and lowercases a comma-separated finishes filter', () => {
    expect(CardSearchQuerySchema.parse({ finishes: 'Foil,Etched' }).finishes).toEqual([
      'foil',
      'etched',
    ]);
    expect(CardSearchQuerySchema.parse({}).finishes).toBeUndefined();
  });

  it('parses comma-separated cardType terms, trimming and dropping blanks', () => {
    expect(CardSearchQuerySchema.parse({ cardType: 'Legendary , Creature' }).cardType).toEqual([
      'Legendary',
      'Creature',
    ]);
    expect(CardSearchQuerySchema.parse({}).cardType).toBeUndefined();
    // Separators-only collapses to an empty list (no filter), never undefined.
    expect(CardSearchQuerySchema.parse({ cardType: '  ,  ' }).cardType).toEqual([]);
  });

  it('accepts a cardType operator and rejects an unknown one', () => {
    expect(CardSearchQuerySchema.parse({ cardTypeOp: 'or' }).cardTypeOp).toBe('or');
    expect(CardSearchQuerySchema.parse({}).cardTypeOp).toBeUndefined();
    expect(CardSearchQuerySchema.safeParse({ cardTypeOp: 'xor' }).success).toBe(false);
  });

  it('caps cardType term length and count (public free-text filter)', () => {
    expect(CardSearchQuerySchema.safeParse({ cardType: 'x'.repeat(41) }).success).toBe(false);
    expect(
      CardSearchQuerySchema.safeParse({
        cardType: Array.from({ length: 9 }, (_, i) => i).join(','),
      }).success
    ).toBe(false);
    expect(
      CardSearchQuerySchema.safeParse({
        cardType: Array.from({ length: 8 }, (_, i) => i).join(','),
      }).success
    ).toBe(true);
  });

  it('parses oracle as a single trimmed substring (not split on commas), capped at 80 chars', () => {
    // A comma is part of the phrase, not a term separator — oracle is free substring search.
    expect(CardSearchQuerySchema.parse({ oracle: '  draw a card, then  ' }).oracle).toBe(
      'draw a card, then'
    );
    expect(CardSearchQuerySchema.parse({}).oracle).toBeUndefined();
    expect(CardSearchQuerySchema.safeParse({ oracle: 'x'.repeat(81) }).success).toBe(false);
  });

  it('parses comma-separated formats and rejects an unknown one', () => {
    expect(CardSearchQuerySchema.parse({ formats: 'commander,modern' }).formats).toEqual([
      'commander',
      'modern',
    ]);
    expect(CardSearchQuerySchema.parse({}).formats).toBeUndefined();
    expect(CardSearchQuerySchema.safeParse({ formats: 'commander,pauperz' }).success).toBe(false);
  });

  it('parses comma-separated keywords, keeping case (the DB vocabulary is exact-case)', () => {
    expect(CardSearchQuerySchema.parse({ keywords: 'Flying , Trample' }).keywords).toEqual([
      'Flying',
      'Trample',
    ]);
    expect(CardSearchQuerySchema.parse({}).keywords).toBeUndefined();
  });

  it('caps keyword term length and count (public free-text filter)', () => {
    expect(CardSearchQuerySchema.safeParse({ keywords: 'x'.repeat(41) }).success).toBe(false);
    expect(
      CardSearchQuerySchema.safeParse({
        keywords: Array.from({ length: 13 }, (_, i) => i).join(','),
      }).success
    ).toBe(false);
    expect(
      CardSearchQuerySchema.safeParse({
        keywords: Array.from({ length: 12 }, (_, i) => i).join(','),
      }).success
    ).toBe(true);
  });

  it('leaves keywordsOp absent by default (service reads it as "or") and rejects an unknown op', () => {
    expect(CardSearchQuerySchema.parse({}).keywordsOp).toBeUndefined();
    expect(CardSearchQuerySchema.parse({ keywordsOp: 'and' }).keywordsOp).toBe('and');
    expect(CardSearchQuerySchema.parse({ keywordsOp: 'or' }).keywordsOp).toBe('or');
    expect(CardSearchQuerySchema.safeParse({ keywordsOp: 'xor' }).success).toBe(false);
  });

  it('accepts an inclusive cmc range, including equal bounds (exact cmc)', () => {
    expect(CardSearchQuerySchema.parse({ cmcMin: '3', cmcMax: '3' }).cmcMin).toBe(3);
    expect(CardSearchQuerySchema.safeParse({ cmcMin: '2', cmcMax: '5' }).success).toBe(true);
    expect(CardSearchQuerySchema.safeParse({ cmcMin: '4' }).success).toBe(true);
  });

  it('rejects an inverted cmc range with the CMC_RANGE_INVALID code', () => {
    const result = CardSearchQuerySchema.safeParse({ cmcMin: '5', cmcMax: '2' });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe('CMC_RANGE_INVALID');
  });
});

describe('CardSortSchema', () => {
  it('accepts the four sort keys', () => {
    for (const key of ['relevance', 'name', 'cmc', 'released']) {
      expect(CardSortSchema.parse(key)).toBe(key);
    }
  });

  it('rejects an unknown sort key', () => {
    expect(CardSortSchema.safeParse('power').success).toBe(false);
  });
});
