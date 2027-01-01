import type { PrismaCardFace, PrismaCardPrint } from '@decksmith/db';
import type { AutocompleteRow, CardSearchRow, CardWithPrintsRecord } from '@decksmith/services';
import { describe, expect, it } from 'vitest';

import {
  toAutocompleteResult,
  toCardSet,
  toSetSymbol,
  toCardPrint,
  toCardSearchResult,
  toCardWithPrints,
} from './card-mapper.js';

const ORACLE_ID = '0000aaaa-0000-0000-0000-000000000000';

const searchRow: CardSearchRow = {
  oracle_id: ORACLE_ID,
  name: 'Lightning Bolt',
  mana_cost: '{R}',
  type_line: 'Instant',
  colors: ['R'],
  cmc: 1,
  image_url: 'https://cards.example/bolt.png',
  print_id: '1111bbbb-0000-0000-0000-000000000000',
  set_code: 'lea',
  set_name: 'Limited Edition Alpha',
  collector_number: '162',
  rarity: 'common',
  eur: '0.50',
};

const autocompleteRow: AutocompleteRow = {
  oracle_id: ORACLE_ID,
  name: 'Lightning Bolt',
  mana_cost: '{R}',
  type_line: 'Instant',
  colors: ['R'],
  cmc: 1,
};

const print: PrismaCardPrint = {
  id: '1111bbbb-0000-0000-0000-000000000000',
  scryfallId: '2222cccc-0000-0000-0000-000000000000',
  oracleId: ORACLE_ID,
  setCode: 'lea',
  setName: 'Limited Edition Alpha',
  collectorNumber: '162',
  illustrationId: '3333dddd-0000-0000-0000-000000000000',
  imageUris: { front: { normal: 'https://cards.example/bolt.png' } },
  rarity: 'common',
  finishes: ['nonfoil'],
  prices: { usd: '1200.00' },
  pricesUpdatedAt: new Date('2026-01-02T03:04:05.000Z'),
  language: 'en',
  localizedName: null,
  localizedType: null,
  localizedText: null,
  releasedAt: new Date('1993-08-05T00:00:00.000Z'),
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
};

const face: PrismaCardFace = {
  id: '4444eeee-0000-0000-0000-000000000000',
  oracleId: ORACLE_ID,
  faceIndex: 0,
  name: 'Delver of Secrets',
  manaCost: '{U}',
  typeLine: 'Creature — Human Wizard',
  oracleText: 'At the beginning of your upkeep…',
  colors: ['U'],
  power: '1',
  toughness: '1',
  loyalty: null,
  defense: null,
};

const cardRecord: CardWithPrintsRecord = {
  oracleId: ORACLE_ID,
  name: 'Lightning Bolt',
  manaCost: '{R}',
  typeLine: 'Instant',
  oracleText: 'Lightning Bolt deals 3 damage to any target.',
  power: null,
  toughness: null,
  loyalty: null,
  defense: null,
  colors: ['R'],
  colorIdentity: ['R'],
  keywords: [],
  producedMana: [],
  cmc: 1,
  layout: 'normal',
  legalities: { commander: 'legal', vintage: 'restricted' },
  rarities: ['common', 'uncommon'],
  finishes: ['nonfoil', 'foil'],
  sets: ['lea', 'm11'],
  scryfallUri: 'https://scryfall.com/card/lea/162',
  firstReleasedAt: new Date('1993-08-05T00:00:00.000Z'),
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  prints: [print],
  faces: [],
};

describe('toCardSearchResult', () => {
  it('maps a full row (incl. the displayed print) from snake_case to the DTO', () => {
    expect(toCardSearchResult(searchRow)).toEqual({
      oracleId: ORACLE_ID,
      name: 'Lightning Bolt',
      manaCost: '{R}',
      typeLine: 'Instant',
      colors: ['R'],
      cmc: 1,
      imageUrl: 'https://cards.example/bolt.png',
      print: {
        id: '1111bbbb-0000-0000-0000-000000000000',
        setCode: 'lea',
        setName: 'Limited Edition Alpha',
        collectorNumber: '162',
        rarity: 'common',
        eur: '0.50',
      },
    });
  });

  it('passes through null mana cost, type line, image and unknown price', () => {
    const result = toCardSearchResult({
      ...searchRow,
      mana_cost: null,
      type_line: null,
      image_url: null,
      eur: null,
    });
    expect(result.manaCost).toBeNull();
    expect(result.typeLine).toBeNull();
    expect(result.imageUrl).toBeNull();
    expect(result.print?.eur).toBeNull();
  });

  it('yields a null print when the join is incomplete (no print columns)', () => {
    const result = toCardSearchResult({
      ...searchRow,
      print_id: null,
      set_code: null,
      set_name: null,
      collector_number: null,
      rarity: null,
      eur: null,
    });
    expect(result.print).toBeNull();
  });
});

describe('toAutocompleteResult', () => {
  it('maps the row and always sets imageUrl to null', () => {
    expect(toAutocompleteResult(autocompleteRow)).toEqual({
      oracleId: ORACLE_ID,
      name: 'Lightning Bolt',
      manaCost: '{R}',
      typeLine: 'Instant',
      colors: ['R'],
      cmc: 1,
      imageUrl: null,
      print: null,
    });
  });
});

describe('toCardPrint', () => {
  it('converts dates to ISO strings', () => {
    const dto = toCardPrint(print);
    expect(dto.releasedAt).toBe('1993-08-05T00:00:00.000Z');
    expect(dto.pricesUpdatedAt).toBe('2026-01-02T03:04:05.000Z');
    expect(dto.createdAt).toBe('2026-01-01T00:00:00.000Z');
  });

  it('maps null optional dates to null (not undefined)', () => {
    const dto = toCardPrint({ ...print, releasedAt: null, pricesUpdatedAt: null });
    expect(dto.releasedAt).toBeNull();
    expect(dto.pricesUpdatedAt).toBeNull();
  });

  it('passes the JSON image and price fields through unchanged', () => {
    const dto = toCardPrint(print);
    expect(dto.imageUris).toEqual({ front: { normal: 'https://cards.example/bolt.png' } });
    expect(dto.prices).toEqual({ usd: '1200.00' });
  });
});

describe('toCardWithPrints', () => {
  it('maps the card, converts dates, and nests the prints', () => {
    const dto = toCardWithPrints(cardRecord);
    expect(dto.oracleId).toBe(ORACLE_ID);
    expect(dto.firstReleasedAt).toBe('1993-08-05T00:00:00.000Z');
    expect(dto.prints).toHaveLength(1);
    expect(dto.prints[0]?.setCode).toBe('lea');
  });

  it('drops the search-support `sets` aggregate (not part of the DTO)', () => {
    const dto = toCardWithPrints(cardRecord);
    expect('sets' in dto).toBe(false);
  });

  it('maps a null firstReleasedAt to null', () => {
    const dto = toCardWithPrints({ ...cardRecord, firstReleasedAt: null });
    expect(dto.firstReleasedAt).toBeNull();
  });

  it('maps multi-face cards face-by-face (dropping DB-only ids)', () => {
    const dto = toCardWithPrints({ ...cardRecord, faces: [face] });
    expect(dto.faces).toEqual([
      {
        faceIndex: 0,
        name: 'Delver of Secrets',
        manaCost: '{U}',
        typeLine: 'Creature — Human Wizard',
        oracleText: 'At the beginning of your upkeep…',
        colors: ['U'],
        power: '1',
        toughness: '1',
        loyalty: null,
        defense: null,
      },
    ]);
  });

  it('returns an empty faces array for single-face cards', () => {
    expect(toCardWithPrints(cardRecord).faces).toEqual([]);
  });
});

describe('toCardSet', () => {
  const VERSION = '3f2a9c1b07de';

  it('turns the release date into a calendar date and keeps the rest', () => {
    expect(
      toCardSet({
        code: 'pdsk',
        name: 'Duskmourn: House of Horror Promos',
        setType: 'promo',
        parentCode: 'dsk',
        releasedAt: new Date('2024-09-27T00:00:00Z'),
        symbolVersion: VERSION,
      })
    ).toEqual({
      code: 'pdsk',
      name: 'Duskmourn: House of Horror Promos',
      setType: 'promo',
      parentCode: 'dsk',
      releasedAt: '2024-09-27',
      symbolVersion: VERSION,
    });
  });

  it('takes the UTC calendar day of a date stored with a time', () => {
    const late = { code: 'x', name: 'X', setType: null, parentCode: null, symbolVersion: null };
    expect(toCardSet({ ...late, releasedAt: new Date('2024-09-27T23:30:00Z') }).releasedAt).toBe(
      '2024-09-27'
    );
  });

  it('keeps null details for a set the sync has not recorded', () => {
    const unknown = {
      code: 'lea',
      name: 'LEA',
      setType: null,
      parentCode: null,
      releasedAt: null,
      symbolVersion: null,
    };
    expect(toCardSet(unknown)).toEqual(unknown);
  });
});

describe('toSetSymbol', () => {
  const paths = [
    { d: 'M0 0h32v32z', evenOdd: true },
    { d: 'M4 4h8v8z', evenOdd: false },
  ];

  it('keeps the viewBox and every path with its fill rule', () => {
    expect(toSetSymbol({ viewBox: '0 0 32 32', paths, version: '3f2a9c1b07de' })).toEqual({
      viewBox: '0 0 32 32',
      paths,
    });
  });

  it('leaves the version out of the response', () => {
    expect(
      toSetSymbol({ viewBox: '0 0 32 32', paths, version: '3f2a9c1b07de' })
    ).not.toHaveProperty('version');
  });

  it('does not change the record it was given', () => {
    const record = { viewBox: '0 0 32 32', paths, version: '3f2a9c1b07de' };

    toSetSymbol(record);

    expect(record).toEqual({ viewBox: '0 0 32 32', paths, version: '3f2a9c1b07de' });
  });
});
