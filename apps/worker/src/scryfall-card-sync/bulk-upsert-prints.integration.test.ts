import { randomUUID } from 'node:crypto';
import { prisma } from '@decksmith/db';
import type { NormalizedPrint } from '@decksmith/scryfall';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { bulkUpsertPrints } from './bulk-upsert-prints.js';

const oracleId = randomUUID();
const scryfallId = randomUUID();
const print: NormalizedPrint = {
  scryfallId,
  oracleId,
  setCode: 'test',
  setName: 'Viewer integration',
  collectorNumber: '1',
  rarity: 'rare',
  finishes: ['foil'],
  language: 'en',
  promoTypes: ['surgefoil'],
};
beforeAll(async () => {
  await prisma.card.create({
    data: {
      oracleId,
      name: 'Viewer metadata fixture',
      colors: [],
      colorIdentity: [],
      cmc: 0,
      layout: 'normal',
      legalities: {},
      scryfallUri: 'https://scryfall.com',
    },
  });
});
afterAll(async () => {
  await prisma.cardPrint.deleteMany({ where: { oracleId } });
  await prisma.card.deleteMany({ where: { oracleId } });
  await prisma.$disconnect();
});
it('persists and updates special and known empty metadata using the real upsert SQL', async () => {
  await prisma.$transaction((db) => bulkUpsertPrints(db, [print]));
  const inserted = await prisma.cardPrint.findUniqueOrThrow({ where: { scryfallId } });
  expect(inserted.promoTypes).toEqual(['surgefoil']);
  await prisma.$transaction((db) => bulkUpsertPrints(db, [{ ...print, promoTypes: [] }]));
  const updated = await prisma.cardPrint.findUniqueOrThrow({ where: { scryfallId } });
  expect(updated.promoTypes).toEqual([]);
});
