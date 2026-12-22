import type { PrismaClient } from '@decksmith/db';

export const VIEWER_CARD_ID = '00000000-0036-4000-8000-000000000001';

/** Own only a deterministic test card; never truncate or rewrite real Scryfall prints. */
export async function seedViewerCard(prisma: PrismaClient, webOrigin: string): Promise<void> {
  const image = `${webOrigin}/favicon.svg`;
  const imageUris = {
    front: {
      small: image,
      normal: image,
      large: image,
      png: image,
      artCrop: image,
      borderCrop: image,
    },
  };
  await prisma.card.upsert({
    where: { oracleId: VIEWER_CARD_ID },
    update: {},
    create: {
      oracleId: VIEWER_CARD_ID,
      name: 'Viewer journey fixture',
      colors: [],
      colorIdentity: [],
      cmc: 0,
      layout: 'normal',
      legalities: {},
      scryfallUri: 'https://scryfall.com',
    },
  });
  for (const [index, title, finishes, promoTypes] of [
    [1, 'Viewer ordinary', ['nonfoil', 'foil'], []],
    [2, 'Viewer galaxy', ['foil'], ['galaxyfoil']],
    [3, 'Viewer textured', ['foil'], ['textured']],
  ] as const) {
    const scryfallId = `00000000-0036-4000-8000-00000000000${index + 1}`;
    const data = {
      oracleId: VIEWER_CARD_ID,
      scryfallId,
      setCode: 'vtest',
      setName: title,
      collectorNumber: String(index),
      imageUris,
      rarity: 'rare',
      finishes: [...finishes],
      promoTypes: [...promoTypes],
      prices: { usd: null, usdFoil: null, eur: null, eurFoil: null },
      releasedAt: new Date(`2026-01-0${4 - index}`),
    };
    await prisma.cardPrint.upsert({ where: { scryfallId }, create: data, update: data });
  }
}
