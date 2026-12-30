import type { CardSet } from '@decksmith/schema/card/sets';

/** A square placeholder symbol: real path data, no network, enough to draw a set symbol. */
const SQUARE_ICON = { viewBox: '0 0 32 32', paths: [{ d: 'M4 4h24v24H4z', evenOdd: false }] };

/**
 * Sample editions for the stories, in the `/cards/sets` response shape: three main editions newest
 * first (Alpha has no symbol), then two sub-editions of Foundations, which the picker lists under it.
 * The main editions come first so `slice(0, 2)` stays two unrelated editions.
 */
export const SAMPLE_CARD_SETS: CardSet[] = [
  {
    code: 'fdn',
    name: 'Foundations',
    setType: 'core',
    parentCode: null,
    releasedAt: '2024-11-15',
    icon: SQUARE_ICON,
  },
  {
    code: 'cmm',
    name: 'Commander Masters',
    setType: 'masters',
    parentCode: null,
    releasedAt: '2023-08-04',
    icon: SQUARE_ICON,
  },
  {
    code: 'lea',
    name: 'Limited Edition Alpha',
    setType: 'core',
    parentCode: null,
    releasedAt: '1993-08-05',
    icon: null,
  },
  {
    code: 'j25',
    name: 'Foundations Jumpstart',
    setType: 'draft_innovation',
    parentCode: 'fdn',
    releasedAt: '2024-11-15',
    icon: SQUARE_ICON,
  },
  {
    code: 'tfdn',
    name: 'Foundations Tokens',
    setType: 'token',
    parentCode: 'fdn',
    releasedAt: '2024-11-15',
    icon: SQUARE_ICON,
  },
];
