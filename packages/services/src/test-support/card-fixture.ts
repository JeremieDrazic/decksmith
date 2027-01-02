// A small, fixed card fixture for the services integration tests (#143 §5).
//
// The trick that makes these tests deterministic WITHOUT truncating the database: every fixture
// card carries a made-up token (none of them a real MTG word) in a searchable field, and each test
// queries its own token. So the assertions see only fixture rows even when the target database also
// holds the full Scryfall sync (your local stack) — and cleanup deletes just these rows, never a
// TRUNCATE that would wipe your working data.

import { type PrismaClient, refreshCardVocabularies } from '@decksmith/db';

/** Made-up tokens, one per concern, so each test isolates exactly its own fixture rows. */
export const TOKEN = {
  /** In a name (weight A) vs in oracle text (weight C), to prove full-text ranking. */
  fts: 'zarquux',
  /** In oracle text of several cards with varied colours / cmc / legality, to prove filters. */
  filter: 'quvorn',
  /** In the name of three cards with an identical sort key, to prove the pagination tie-break. */
  paginate: 'plixnar',
  /** In the name of the card with two prints, to prove the newest-print image join. */
  image: 'brindlebeast',
  /** In the names used for trigram autocomplete. */
  autocomplete: 'snurfle',
  /** In the name of the keyword-filter cards, to isolate the keyword OR/AND assertions. */
  keyword: 'zqkwname',
} as const;

/**
 * Made-up keyword values the keyword fixtures carry — none a real MTG keyword, so assertions hold
 * even against a database that also holds the real Scryfall vocabulary.
 *
 * - `a` / `b` drive the search OR/AND tests (each on two cards).
 * - `kept` / `dropped` drive the `listCardKeywords` frequency-threshold test: `kept` sits on five
 *   cards (at the floor, so it stays) and `dropped` on four of them (below the floor, so it is
 *   filtered out), pinning the cutoff at exactly {@link listCardKeywords}'s minimum.
 */
export const KEYWORDS = {
  a: 'Zqkwflying',
  b: 'Zqkwtrample',
  kept: 'Zqkwkept',
  dropped: 'Zqkwdropped',
} as const;

const NEW_PRINT_IMAGE = 'https://scryfall.test/brindlebeast-new.png';
const OLD_PRINT_IMAGE = 'https://scryfall.test/brindlebeast-old.png';
/** The editions of the image card's two prints; the card is in both. */
const NEW_PRINT_SET = 'new';
const OLD_PRINT_SET = 'old';

type CardSeed = {
  oracleId: string;
  name: string;
  typeLine?: string;
  oracleText?: string;
  cmc: number;
  colors?: string[];
  rarities?: string[];
  sets?: string[];
  finishes?: string[];
  keywords?: string[];
  legalities?: Record<string, string>;
  firstReleasedAt?: Date;
};

const CARDS: CardSeed[] = [
  // Full-text: same token in a name (A) and in oracle text (C) → the name card must rank first.
  {
    oracleId: 'itest-fts-name',
    name: 'Zarquux Strike',
    typeLine: 'Instant',
    oracleText: 'Deal 3 damage to any target.',
    cmc: 1,
    colors: ['R'],
    rarities: ['common'],
  },
  {
    oracleId: 'itest-fts-text',
    name: 'Quiet Contemplation',
    typeLine: 'Sorcery',
    oracleText: 'You sense a zarquux drawing near.',
    cmc: 2,
    colors: ['U'],
    rarities: ['uncommon'],
  },

  // Filters: all share the token; they differ by colour, cmc, Standard legality and finish.
  {
    oracleId: 'itest-fil-r',
    name: 'Ember quvorn',
    typeLine: 'Legendary Creature — Phoenix',
    oracleText: 'quvorn ember',
    cmc: 1,
    colors: ['R'],
    legalities: { standard: 'legal' },
    finishes: ['nonfoil', 'foil'],
    sets: ['zqtsa'],
  },
  {
    oracleId: 'itest-fil-u',
    name: 'Tide quvorn',
    typeLine: 'Instant',
    oracleText: 'quvorn tide',
    cmc: 5,
    colors: ['U'],
    legalities: { standard: 'not_legal', modern: 'legal' },
    finishes: ['nonfoil'],
    sets: ['zqtsb'],
  },
  {
    oracleId: 'itest-fil-rg',
    name: 'Bramble quvorn',
    typeLine: 'Creature — Beast',
    oracleText: 'quvorn bramble',
    cmc: 3,
    colors: ['R', 'G'],
    legalities: { standard: 'legal' },
    finishes: ['etched'],
  },
  // Colourless (empty colour identity) — a subset of any identity selection, so the
  // identity filter keeps it. Kept out of the colour/cmc/format/finish assertions by
  // having no colours, a high cmc, no Standard legality and only nonfoil.
  {
    oracleId: 'itest-fil-c',
    name: 'Void quvorn',
    typeLine: 'Artifact',
    oracleText: 'quvorn void',
    cmc: 7,
    colors: [],
    legalities: {},
    finishes: ['nonfoil'],
  },

  // Pagination: three cards, same token in the name, no release date → `released` sort ties on
  // NULLS LAST, so the oracle_id tie-break decides the order (a, b, c).
  { oracleId: 'itest-pag-a', name: 'Plixnar Alpha', cmc: 4 },
  { oracleId: 'itest-pag-b', name: 'Plixnar Beta', cmc: 4 },
  { oracleId: 'itest-pag-c', name: 'Plixnar Gamma', cmc: 4 },

  // Image join: one card, two prints (below) with different release dates. Its card-level
  // aggregates hold what either print has, as the sync would compute them.
  {
    oracleId: 'itest-img',
    name: 'Brindlebeast Prime',
    cmc: 6,
    colors: ['G'],
    sets: [OLD_PRINT_SET, NEW_PRINT_SET],
    rarities: ['common', 'mythic'],
    finishes: ['nonfoil', 'foil'],
  },

  // Autocomplete: trigram substring on the name; positions differ for the ORDER BY.
  { oracleId: 'itest-ac-1', name: 'Snurfle Alpha', cmc: 2 },
  { oracleId: 'itest-ac-2', name: 'Mega Snurfle', cmc: 3 },
  { oracleId: 'itest-ac-3', name: 'Snurfle', cmc: 1 },

  // Keyword filter: four cards sharing the name token, with different keyword arrays — one with
  // both made-up keywords, one with each, one with none — to prove OR (overlap) vs AND (contains).
  { oracleId: 'itest-kw-both', name: 'Zqkwname Both', cmc: 2, keywords: [KEYWORDS.a, KEYWORDS.b] },
  { oracleId: 'itest-kw-a', name: 'Zqkwname Alpha', cmc: 2, keywords: [KEYWORDS.a] },
  { oracleId: 'itest-kw-b', name: 'Zqkwname Beta', cmc: 2, keywords: [KEYWORDS.b] },
  { oracleId: 'itest-kw-none', name: 'Zqkwname None', cmc: 2, keywords: [] },

  // Keyword vocabulary threshold: `listCardKeywords` keeps a keyword only when it appears on at
  // least its minimum number of cards. `kept` is on all five of these, so it stays; `dropped` is
  // on four of them, so it falls below the floor and is filtered out — pinning the cutoff exactly.
  // A distinct name token ('vocabqz') keeps them clear of the OR/AND search assertions above.
  {
    oracleId: 'itest-kwv-1',
    name: 'Vocabqz One',
    cmc: 1,
    keywords: [KEYWORDS.kept, KEYWORDS.dropped],
  },
  {
    oracleId: 'itest-kwv-2',
    name: 'Vocabqz Two',
    cmc: 1,
    keywords: [KEYWORDS.kept, KEYWORDS.dropped],
  },
  {
    oracleId: 'itest-kwv-3',
    name: 'Vocabqz Three',
    cmc: 1,
    keywords: [KEYWORDS.kept, KEYWORDS.dropped],
  },
  {
    oracleId: 'itest-kwv-4',
    name: 'Vocabqz Four',
    cmc: 1,
    keywords: [KEYWORDS.kept, KEYWORDS.dropped],
  },
  { oracleId: 'itest-kwv-5', name: 'Vocabqz Five', cmc: 1, keywords: [KEYWORDS.kept] },
];

/** Every oracle ID this fixture owns — the exact set cleanup removes. */
export const FIXTURE_ORACLE_IDS = CARDS.map((c) => c.oracleId);

type PrintSeed = {
  scryfallId: string;
  oracleId: string;
  collectorNumber: string;
  releasedAt?: Date;
  imageUris?: { front: { normal: string } };
  setCode?: string;
  setName?: string;
  rarity?: string;
  finishes?: string[];
  prices?: Record<string, string>;
};

// One print per card (a card without a print is unrealistic), plus a second, newer print for the
// image card so the newest-print image join has something to pick. The two image-card prints carry
// distinct set / rarity / price, and only the older one is foil, so the displayed-print projection
// can be proven to pick the newest, or the one that matches an edition, rarity or finish filter.
const PRINTS: PrintSeed[] = [
  ...CARDS.map((c, i) => ({
    scryfallId: `itest-print-${String(i)}`,
    oracleId: c.oracleId,
    collectorNumber: String(i + 1),
  })),
  {
    scryfallId: 'itest-img-old',
    oracleId: 'itest-img',
    collectorNumber: '100',
    releasedAt: new Date('2020-01-01'),
    imageUris: { front: { normal: OLD_PRINT_IMAGE } },
    setCode: OLD_PRINT_SET,
    setName: 'Brindle Classic',
    rarity: 'common',
    finishes: ['nonfoil', 'foil'],
    prices: { eur: '1.00' },
  },
  {
    scryfallId: 'itest-img-new',
    oracleId: 'itest-img',
    collectorNumber: '101',
    releasedAt: new Date('2023-06-01'),
    imageUris: { front: { normal: NEW_PRINT_IMAGE } },
    setCode: NEW_PRINT_SET,
    setName: 'Brindle Remastered',
    rarity: 'mythic',
    prices: { eur: '9.99' },
  },
];

/** The image URL the search row should carry for the image card (its newest print's front normal). */
export const EXPECTED_NEWEST_IMAGE = NEW_PRINT_IMAGE;

/** The displayed-print projection the search row should carry for the image card (its newest print). */
export const EXPECTED_NEWEST_PRINT = {
  set_code: NEW_PRINT_SET,
  set_name: 'Brindle Remastered',
  collector_number: '101',
  rarity: 'mythic',
  eur: '9.99',
} as const;

/** The image URL of the image card's older print, displayed when a filter matches only it. */
export const EXPECTED_OLDER_IMAGE = OLD_PRINT_IMAGE;

/** The displayed-print projection of the image card's older print. */
export const EXPECTED_OLDER_PRINT = {
  set_code: OLD_PRINT_SET,
  set_name: 'Brindle Classic',
  collector_number: '100',
  rarity: 'common',
  eur: '1.00',
} as const;

/** Deletes this fixture's rows, without recomputing the lists built from them. */
async function deleteCardFixture(prisma: PrismaClient): Promise<void> {
  // Prints first: `onDelete: Restrict` on the card relation.
  await prisma.cardPrint.deleteMany({ where: { oracleId: { in: FIXTURE_ORACLE_IDS } } });
  await prisma.card.deleteMany({ where: { oracleId: { in: FIXTURE_ORACLE_IDS } } });
}

/**
 * Deletes only this fixture's rows, then recomputes the edition and keyword lists, so the fixture's
 * editions and keywords do not stay in the lists of your working database.
 */
export async function cleanCardFixture(prisma: PrismaClient): Promise<void> {
  await deleteCardFixture(prisma);
  await refreshCardVocabularies();
}

/**
 * Removes any fixture rows left over from a previous run, inserts the fixture, then recomputes the
 * edition and keyword lists: they are precomputed, and only show rows written before a refresh.
 */
export async function seedCardFixture(prisma: PrismaClient): Promise<void> {
  await deleteCardFixture(prisma);

  await prisma.card.createMany({
    data: CARDS.map((c) => ({
      oracleId: c.oracleId,
      name: c.name,
      typeLine: c.typeLine ?? null,
      oracleText: c.oracleText ?? null,
      cmc: c.cmc,
      colors: c.colors ?? [],
      colorIdentity: c.colors ?? [],
      keywords: c.keywords ?? [],
      producedMana: [],
      layout: 'normal',
      legalities: c.legalities ?? {},
      rarities: c.rarities ?? ['common'],
      finishes: c.finishes ?? ['nonfoil'],
      sets: c.sets ?? ['tst'],
      scryfallUri: `https://scryfall.test/${c.oracleId}`,
      firstReleasedAt: c.firstReleasedAt ?? null,
    })),
  });

  await prisma.cardPrint.createMany({
    data: PRINTS.map((p) => ({
      scryfallId: p.scryfallId,
      oracleId: p.oracleId,
      setCode: p.setCode ?? 'tst',
      setName: p.setName ?? null,
      collectorNumber: p.collectorNumber,
      rarity: p.rarity ?? 'common',
      finishes: p.finishes ?? ['nonfoil'],
      prices: p.prices ?? {},
      releasedAt: p.releasedAt ?? null,
      imageUris: p.imageUris ?? undefined,
    })),
  });

  await refreshCardVocabularies();
}
