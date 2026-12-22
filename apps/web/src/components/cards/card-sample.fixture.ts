import type { CardSearchResult } from '@decksmith/schema/card/card';

/** A neutral card-shaped placeholder image — no network, clean in Storybook and CI. */
const PLACEHOLDER_IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="488" height="680" viewBox="0 0 488 680">' +
      '<rect width="488" height="680" rx="28" fill="#2b2740"/>' +
      '<rect x="28" y="28" width="432" height="300" rx="12" fill="#3a3658"/>' +
      '<rect x="28" y="352" width="432" height="300" rx="12" fill="#211e33"/>' +
      '</svg>'
  );

/**
 * Sample card search results for the browse-grid stories, keyed by role (object,
 * not array, so each lookup is typed without an index guard). Covers the mix the
 * real grid must handle: coloured, multicolour and colourless auras, a missing
 * image, a null print, an unknown price, and a very long name. Grid stories use
 * `Object.values(SAMPLE_CARDS)` for the list form.
 */
export const SAMPLE_CARDS = {
  bolt: {
    oracleId: '00000000-0000-4000-8000-000000000001',
    name: 'Lightning Bolt',
    manaCost: '{R}',
    typeLine: 'Instant',
    colors: ['R'],
    cmc: 1,
    imageUrl: PLACEHOLDER_IMAGE,
    print: {
      id: '00000000-0000-4000-8000-0000000000a1',
      setCode: 'lea',
      setName: 'Limited Edition Alpha',
      collectorNumber: '161',
      rarity: 'common',
      eur: '4.50',
    },
  },
  elder: {
    oracleId: '00000000-0000-4000-8000-000000000002',
    name: 'Sakura-Tribe Elder',
    manaCost: '{1}{G}',
    typeLine: 'Creature — Snake Shaman',
    colors: ['G'],
    cmc: 2,
    imageUrl: PLACEHOLDER_IMAGE,
    print: {
      id: '00000000-0000-4000-8000-0000000000a2',
      setCode: 'chk',
      setName: 'Champions of Kamigawa',
      collectorNumber: '239',
      rarity: 'common',
      eur: '1.20',
    },
  },
  niv: {
    oracleId: '00000000-0000-4000-8000-000000000003',
    name: 'Niv-Mizzet, the Firemind',
    manaCost: '{2}{U}{U}{R}{R}',
    typeLine: 'Legendary Creature — Dragon Wizard',
    colors: ['U', 'R'],
    cmc: 6,
    imageUrl: PLACEHOLDER_IMAGE,
    print: {
      id: '00000000-0000-4000-8000-0000000000a3',
      setCode: 'grn',
      setName: 'Guilds of Ravnica',
      collectorNumber: '192',
      rarity: 'mythic',
      eur: '2.80',
    },
  },
  sol: {
    oracleId: '00000000-0000-4000-8000-000000000004',
    name: 'Sol Ring',
    manaCost: '{1}',
    typeLine: 'Artifact',
    colors: [],
    cmc: 1,
    imageUrl: PLACEHOLDER_IMAGE,
    print: {
      id: '00000000-0000-4000-8000-0000000000a4',
      setCode: 'cmr',
      setName: 'Commander Legends',
      collectorNumber: '472',
      rarity: 'uncommon',
      eur: null,
    },
  },
  jodah: {
    oracleId: '00000000-0000-4000-8000-000000000005',
    name: 'Jodah, the Unifier — Herald of the Eternal Flame of the First Sliver',
    manaCost: '{2}{W}{U}{B}{R}{G}',
    typeLine: 'Legendary Creature — Human Wizard',
    colors: ['W', 'U', 'B', 'R', 'G'],
    cmc: 7,
    imageUrl: null,
    print: {
      id: '00000000-0000-4000-8000-0000000000a5',
      setCode: 'dmu',
      setName: 'Dominaria United',
      collectorNumber: '203',
      rarity: 'rare',
      eur: '0.90',
    },
  },
} satisfies Record<string, CardSearchResult>;
