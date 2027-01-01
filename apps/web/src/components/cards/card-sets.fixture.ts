import type { CardSet } from '@decksmith/schema/card/sets';

/** A symbol version, as the API gives it: an opaque token. */
const SYMBOL_VERSION = '3f2a9c1b07de';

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
    symbolVersion: SYMBOL_VERSION,
  },
  {
    code: 'cmm',
    name: 'Commander Masters',
    setType: 'masters',
    parentCode: null,
    releasedAt: '2023-08-04',
    symbolVersion: SYMBOL_VERSION,
  },
  {
    code: 'lea',
    name: 'Limited Edition Alpha',
    setType: 'core',
    parentCode: null,
    releasedAt: '1993-08-05',
    symbolVersion: null,
  },
  {
    code: 'j25',
    name: 'Foundations Jumpstart',
    setType: 'draft_innovation',
    parentCode: 'fdn',
    releasedAt: '2024-11-15',
    symbolVersion: SYMBOL_VERSION,
  },
  {
    code: 'tfdn',
    name: 'Foundations Tokens',
    setType: 'token',
    parentCode: 'fdn',
    releasedAt: '2024-11-15',
    symbolVersion: SYMBOL_VERSION,
  },
];
