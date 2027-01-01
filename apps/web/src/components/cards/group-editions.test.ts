import type { CardSet } from '@decksmith/schema/card/sets';
import { describe, expect, it } from 'vitest';

import { groupEditions } from './group-editions';

function set(
  code: string,
  parentCode: string | null = null,
  releasedAt: string | null = '2024-01-01'
): CardSet {
  return {
    code,
    name: code.toUpperCase(),
    setType: null,
    parentCode,
    releasedAt,
    symbolVersion: null,
  };
}

/** The entries as "code > group", for readable assertions. */
function layout(sets: CardSet[]) {
  return groupEditions(sets).map(({ set: entry, group }) => `${entry.code} > ${group.key}`);
}

describe('groupEditions', () => {
  it('heads a main edition over its sub-editions, and a lone edition alone', () => {
    const sets = [
      set('dsc', 'dsk'),
      set('fdn', null, '2024-11-15'),
      set('dsk'),
      set('tdsk', 'dsk'),
    ];
    expect(layout(sets)).toEqual(['fdn > fdn', 'dsk > dsk', 'dsc > dsk', 'tdsk > dsk']);
  });

  it('names the group after its main edition, with its year', () => {
    const [main] = groupEditions([set('dsk', null, '2024-09-27'), set('dsc', 'dsk')]);
    expect(main?.group).toEqual({ key: 'dsk', label: 'DSK', detail: '2024' });
  });

  it('puts a sub-edition of a sub-edition under the topmost edition in the list', () => {
    expect(layout([set('m3c'), set('tm3c', 'm3c'), set('mh3'), set('m3c2', 'tm3c')])).toEqual([
      'm3c > m3c',
      'tm3c > m3c',
      'm3c2 > m3c',
      'mh3 > mh3',
    ]);
  });

  it('keeps a sub-edition whose parent has no prints as a lone edition', () => {
    expect(layout([set('pdsk', 'dsk')])).toEqual(['pdsk > pdsk']);
  });

  it('leaves the members of a parent cycle, and a set that leads into one, standing alone', () => {
    expect(layout([set('a', 'b'), set('b', 'a'), set('c', 'a')])).toEqual([
      'a > a',
      'b > b',
      'c > c',
    ]);
  });

  it('loses no edition in a chain of any length', () => {
    const chain = Array.from({ length: 12 }, (_, index) =>
      set(`s${String(index)}`, index === 0 ? null : `s${String(index - 1)}`)
    );
    expect(layout(chain)).toEqual(chain.map((entry) => `${entry.code} > s0`));
  });

  it('gives an edition without a date a heading without a year', () => {
    const [alpha] = groupEditions([set('lea', null, null)]);
    expect(alpha?.group).toEqual({ key: 'lea', label: 'LEA', detail: undefined });
  });

  it('returns nothing for no editions', () => {
    expect(groupEditions([])).toEqual([]);
  });
});
