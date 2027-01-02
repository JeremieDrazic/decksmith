import { prisma, refreshCardVocabularies } from '@decksmith/db';

/**
 * What the database holds, for a query budget:
 * - `synthetic`: the catalog this file writes, the same on every run, so page counts are exact;
 * - `other`: another catalog of a real size (a copy of production), where page counts differ;
 * - `none`: a few fixture rows, where a query's plan and page count say nothing.
 */
type Volume = 'synthetic' | 'other' | 'none';

/** As many cards as production holds (35,289 on 2027-01-02). */
const CARD_COUNT = 35_000;
/** As many editions as production holds, spread over thirty years (one every twelve days). */
const SET_COUNT = 900;
/** Below this the database is a fixture, not a volume. */
const VOLUME_FLOOR = 20_000;
/**
 * How long the fill may take. Prisma ends a transaction after 5 s by default; the fill takes 2 s on
 * a laptop and 9 s on a CI runner.
 */
const FILL_TIMEOUT_MS = 120_000;
/** The first synthetic card: its presence says the catalog is this file's. */
const MARKER_ID = 'vol-1';

/**
 * Each card has three prints. A print's edition comes from the card's number times one of these
 * primes, modulo the number of editions: spread evenly, and the same on every run.
 */
const PRINT_SPREAD = '(VALUES (1, 7919), (2, 104729), (3, 1299709)) AS spread(k, prime)';

/**
 * The edition (0 is the oldest) of print `k` of card `n`. One card in ninety is also in the oldest
 * edition, which makes it an old and large one, like the core sets of the 1990s: sorted newest
 * first, its 500 cards come after all the others. That is the case a planner gets wrong.
 */
const EDITION = `(CASE WHEN k = 1 AND n % 90 = 0 THEN 0
  ELSE ((n::bigint * prime) % ${SET_COUNT})::integer END)`;

/** The rarity of print `k` of card `n`, in near-real shares, and unrelated to its edition. */
const RARITY = `(ARRAY['common','common','uncommon','uncommon','rare','mythic'])[1 + (n / 7 + k) % 6]`;

const INSERT_CARDS = `
  INSERT INTO cards (
    oracle_id, name, mana_cost, type_line, oracle_text, colors, color_identity, keywords, cmc,
    layout, legalities, rarities, finishes, sets, scryfall_uri, first_released_at, updated_at
  )
  SELECT
    'vol-' || n,
    -- One name in a hundred holds a real word to search; the others are made-up words.
    CASE WHEN n % 100 = 0 THEN 'Dragon'
      ELSE initcap(translate(substr(md5(n::text), 1, 8), '0123456789', 'aeiouaeiou')) END
      || ' ' || (ARRAY['Herald','Scout','Mage','Warden','Raider','Seer','Champion'])[1 + n % 7]
      || ' ' || n,
    '{' || (n % 8) || '}',
    CASE WHEN n % 4 = 0 THEN 'Instant' ELSE 'Legendary Creature — Volume' END,
    CASE WHEN n % 80 = 0 THEN 'Flying. When this dragon enters, draw a card. ' ELSE '' END
      || repeat('Target creature gets +1/+1 until end of turn. ', 3),
    color.colors, color.colors,
    CASE WHEN n % 10 = 0 THEN ARRAY['Flying'] WHEN n % 11 = 0 THEN ARRAY['Trample']
      ELSE ARRAY[]::text[] END,
    n % 8,
    'normal',
    (SELECT jsonb_object_agg(format, CASE WHEN (n + i) % 4 = 0 THEN 'not_legal' ELSE 'legal' END)
      FROM unnest(ARRAY['standard','future','historic','timeless','gladiator','pioneer','modern',
        'legacy','pauper','vintage','penny','commander','oathbreaker','standardbrawl','brawl',
        'alchemy','paupercommander','duel','oldschool','premodern','predh'])
        WITH ORDINALITY AS f(format, i)),
    prints.rarities, ARRAY['nonfoil','foil'], prints.sets,
    'https://scryfall.com/card/vol/' || n,
    prints.first_released_at, now()
  FROM generate_series(1, ${CARD_COUNT}) AS n
  CROSS JOIN LATERAL (
    SELECT CASE n % 10
      WHEN 0 THEN ARRAY[]::text[] WHEN 1 THEN ARRAY['W'] WHEN 2 THEN ARRAY['W']
      WHEN 3 THEN ARRAY['U'] WHEN 4 THEN ARRAY['U'] WHEN 5 THEN ARRAY['B'] WHEN 6 THEN ARRAY['R']
      WHEN 7 THEN ARRAY['G'] WHEN 8 THEN ARRAY['G'] ELSE ARRAY['G','W'] END AS colors
  ) color
  CROSS JOIN LATERAL (
    SELECT
      array_agg(DISTINCT 'v' || lpad(${EDITION}::text, 3, '0')) AS sets,
      array_agg(DISTINCT ${RARITY}) AS rarities,
      min(DATE '1993-08-05' + ${EDITION} * 12) AS first_released_at
    FROM ${PRINT_SPREAD}
  ) prints
`;

// The first thirty cards are reprinted like a basic land: 900 prints for the first, 450 for the
// second… The rows are written in a shuffled order, so that a card's prints sit on different
// pages, as they do in a table filled edition after edition over thirty years.
const INSERT_PRINTS = `
  INSERT INTO card_prints (
    id, scryfall_id, oracle_id, set_code, set_name, collector_number, rarity, finishes, prices,
    image_uris, released_at, updated_at
  )
  SELECT
    gen_random_uuid()::text, 'vol-' || n || '-' || k || '-' || copy, 'vol-' || n,
    'v' || lpad(edition::text, 3, '0'), 'Volume Set ' || edition, n || '-' || k || '-' || copy,
    ${RARITY},
    ARRAY['nonfoil'], '{"eur": "1.50", "usd": "1.75"}'::jsonb,
    jsonb_build_object('front', (
      SELECT jsonb_object_agg(size, 'https://cards.scryfall.io/' || size || '/front/v/o/vol-'
        || n || '-' || k || '-' || copy || '.jpg?1700000000')
      FROM unnest(ARRAY['small','normal','large','png','artCrop','borderCrop']) AS size
    )),
    DATE '1993-08-05' + edition * 12, now()
  FROM generate_series(1, ${CARD_COUNT}) AS n
  CROSS JOIN ${PRINT_SPREAD}
  CROSS JOIN LATERAL (SELECT ${EDITION} AS edition) e
  CROSS JOIN LATERAL generate_series(1, CASE WHEN n <= 30 THEN 300 / n ELSE 1 END) AS copy
  ORDER BY md5(n || '-' || k || '-' || copy)
`;

/**
 * Says what the database holds, and fills an empty one with a synthetic catalog the size and shape
 * of production's: 35,000 cards, 108,000 prints, 900 editions. A budget measured on a fixture of
 * ten rows is meaningless: the planner reads a tiny table whole, whatever the query.
 *
 * The shape is what the queries are sensitive to, so it is kept: rows as wide as the real ones (a
 * legalities object, an image object), an edition tied to a date (a card's first release is its
 * oldest edition's), colours, rarities and keywords in near-real shares, a word to search in one
 * name out of a hundred, and a few cards with hundreds of prints.
 *
 * It fills only where asked: nobody wants 143,000 rows by surprise in a development database. CI
 * asks (`CI`), and so does `QUERY_BUDGET_SEED=1`. A database that already has a volume is left
 * alone.
 *
 * @returns What the database holds once this has run
 */
export async function seedVolume(): Promise<Volume> {
  const [{ count, marked }] = await prisma.$queryRaw<[{ count: number; marked: boolean }]>`
    SELECT
      (SELECT count(*)::integer FROM cards) AS count,
      EXISTS (SELECT 1 FROM cards WHERE oracle_id = ${MARKER_ID}) AS marked
  `;
  if (count >= VOLUME_FLOOR) return marked ? 'synthetic' : 'other';
  if (!process.env['CI'] && process.env['QUERY_BUDGET_SEED'] !== '1') return 'none';

  // Both or neither: a catalog with cards and no prints would pass for a volume on the next run.
  await prisma.$transaction(
    async (tx) => {
      await tx.$executeRawUnsafe(INSERT_CARDS);
      await tx.$executeRawUnsafe(INSERT_PRINTS);
    },
    { timeout: FILL_TIMEOUT_MS }
  );
  await refreshCardVocabularies();
  // Fresh statistics and a visibility map: what autovacuum gives the planner in production.
  await prisma.$executeRawUnsafe('VACUUM (ANALYZE) cards');
  await prisma.$executeRawUnsafe('VACUUM (ANALYZE) card_prints');
  return 'synthetic';
}
