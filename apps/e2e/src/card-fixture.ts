// Card fixture for the browse journey (#142 step 1). Seeded into the local Supabase stack by
// global-setup, alongside the test account. Like the §5 integration fixture, every card carries a
// made-up token in its name ("Zqtest") that no real MTG card contains, so the journey's search and
// filter assertions are deterministic even against a persistent local stack that also holds the
// full Scryfall sync — and cleanup deletes only these rows, never a TRUNCATE.
//
// apps/e2e imports nothing from the application's logic layers (architecture wall, ADR-0005) — only
// @decksmith/db, to seed, exactly as global-setup and the integration tests do. The PrismaClient is
// passed in rather than imported at module load, so the stack env is validated before any client is
// constructed.

import { type PrismaClient, refreshCardVocabularies } from '@decksmith/db';

/** The name token unique to this fixture — searching it returns exactly these cards. */
export const CARD_TOKEN = 'Zqtest';

type CardSeed = {
  oracleId: string;
  name: string;
  colors: string[];
  rarity: string;
  eur: string;
  /** Distinct per card so the mana-value filter narrows the result deterministically. */
  cmc: number;
  /** Per-card legalities so the format filter narrows the result deterministically. */
  legalities: Record<string, string>;
  /** Distinct set code per card so the set/edition filter narrows deterministically. */
  set: { code: string; name: string };
  /** Distinct finishes per card so the finish filter narrows deterministically. */
  finishes: string[];
  /** Distinct type line per card so the card-type filter narrows deterministically. */
  typeLine: string;
  /** Distinct oracle text per card so the oracle-text filter narrows deterministically. */
  oracleText: string;
  /**
   * Keyword abilities per card so the keyword filter proves OR (any) vs AND (all): only
   * Emberwing carries both, so `Flying` alone keeps two cards and `Flying`+`Haste` under
   * AND keeps just Emberwing.
   */
  keywords: string[];
};

// Filler cards that carry the journey's tested keywords (Flying/Haste/Trample) on enough cards to
// clear the production vocabulary floor: `listCardKeywords` only surfaces a keyword that appears on
// at least MIN_CARDS_FOR_KEYWORD cards (5, added in #231), so without these the keyword picker would
// never offer Flying/Haste and the filter step could not run. Their names avoid the `Zqtest` token,
// so they never match the journey's search and every filtered result count stays unchanged.
const KEYWORD_FLOOR_FILLERS: CardSeed[] = Array.from({ length: 5 }, (_, index) => ({
  oracleId: `0e2e0000-0000-4000-8000-00000001000${String(index)}`,
  name: `Zqfiller Keyworder ${String(index + 1)}`,
  colors: [],
  rarity: 'common',
  eur: '0.10',
  cmc: 1,
  legalities: { commander: 'legal' },
  set: { code: 'zqf', name: 'Zqfiller Set' },
  finishes: ['nonfoil'],
  typeLine: 'Creature',
  oracleText: 'Filler card for keyword-vocabulary coverage.',
  keywords: ['Flying', 'Haste', 'Trample'],
}));

// Fixed, valid UUIDs: the API response schema validates `oracleId` as a UUID (real cards
// have one), so made-up string ids would fail serialization. These are stable so cleanup
// can target them exactly.
const CARDS: CardSeed[] = [
  {
    oracleId: '0e2e0000-0000-4000-8000-000000000001',
    name: 'Zqtest Emberwing',
    colors: ['R'],
    rarity: 'common',
    eur: '0.25',
    cmc: 2,
    legalities: { commander: 'legal', modern: 'legal' },
    set: { code: 'zqa', name: 'Zqtest Set A' },
    finishes: ['nonfoil', 'foil'],
    typeLine: 'Legendary Creature — Phoenix',
    oracleText: 'Flying. When Zqtest Emberwing enters, it deals 2 damage.',
    keywords: ['Flying', 'Haste'],
  },
  {
    oracleId: '0e2e0000-0000-4000-8000-000000000002',
    name: 'Zqtest Tideseer',
    colors: ['U'],
    rarity: 'rare',
    eur: '3.40',
    cmc: 4,
    legalities: { commander: 'legal' },
    set: { code: 'zqb', name: 'Zqtest Set B' },
    finishes: ['nonfoil'],
    typeLine: 'Creature — Merfolk Wizard',
    oracleText: 'Draw a card, then discard a card.',
    keywords: ['Flying'],
  },
  {
    oracleId: '0e2e0000-0000-4000-8000-000000000003',
    name: 'Zqtest Grovecaller',
    colors: ['G'],
    rarity: 'uncommon',
    eur: '1.10',
    cmc: 6,
    legalities: { commander: 'legal' },
    set: { code: 'zqc', name: 'Zqtest Set C' },
    finishes: ['etched'],
    typeLine: 'Sorcery',
    oracleText: 'Search your library for a land card.',
    keywords: ['Trample'],
  },
  ...KEYWORD_FLOOR_FILLERS,
];

/** Every oracle ID this fixture owns — the exact set cleanup removes. */
const FIXTURE_ORACLE_IDS = CARDS.map((card) => card.oracleId);

/** Deletes only this fixture's rows (prints first — `onDelete: Restrict` on the card relation). */
export async function cleanCardFixture(prisma: PrismaClient): Promise<void> {
  await prisma.cardPrint.deleteMany({ where: { oracleId: { in: FIXTURE_ORACLE_IDS } } });
  await prisma.card.deleteMany({ where: { oracleId: { in: FIXTURE_ORACLE_IDS } } });
}

/** Removes any leftover fixture rows, then inserts the cards and one print each. */
export async function seedCardFixture(prisma: PrismaClient): Promise<void> {
  await cleanCardFixture(prisma);

  await prisma.card.createMany({
    data: CARDS.map((card) => ({
      oracleId: card.oracleId,
      name: card.name,
      typeLine: card.typeLine,
      oracleText: card.oracleText,
      cmc: card.cmc,
      colors: card.colors,
      colorIdentity: card.colors,
      keywords: card.keywords,
      producedMana: [],
      layout: 'normal',
      legalities: card.legalities,
      rarities: [card.rarity],
      finishes: card.finishes,
      sets: [card.set.code],
      scryfallUri: `https://scryfall.test/${card.oracleId}`,
      firstReleasedAt: new Date('2024-01-01'),
    })),
  });

  await prisma.cardPrint.createMany({
    data: CARDS.map((card, index) => ({
      scryfallId: `e2e-print-${String(index)}`,
      oracleId: card.oracleId,
      setCode: card.set.code,
      setName: card.set.name,
      collectorNumber: String(index + 1),
      rarity: card.rarity,
      finishes: card.finishes,
      prices: { eur: card.eur },
      releasedAt: new Date('2024-01-01'),
    })),
  });

  // The edition and keyword lists are precomputed: without this the pickers would not offer the
  // fixture's editions and keywords.
  await refreshCardVocabularies();
}
