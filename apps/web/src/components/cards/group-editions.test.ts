import type { CardSet } from '@decksmith/schema/card/sets';
import { describe, expect, it } from 'vitest';

import { groupEditions } from './group-editions';

function set(
  code: string,
  parentCode: string | null = null,
  releasedAt: string | null = '2024-01-01'
): CardSet {
  return { code, name: code.toUpperCase(), setType: null, parentCode, releasedAt, icon: null };
}

/** The entries as "code", "code > group" or "code (year)", for readable assertions. */
function layout(sets: CardSet[]) {
  return groupEditions(sets).map(({ set: entry, group, detail }) =>
    group ? `${entry.code} > ${group.key}` : `${entry.code} (${detail ?? '-'})`
  );
}

describe('groupEditions', () => {
  it('heads a main edition over its sub-editions, and gives a lone edition its year', () => {
    const sets = [
      set('dsc', 'dsk'),
      set('fdn', null, '2024-11-15'),
      set('dsk'),
      set('tdsk', 'dsk'),
    ];
    expect(layout(sets)).toEqual(['fdn (2024)', 'dsk > dsk', 'dsc > dsk', 'tdsk > dsk']);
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
      'mh3 (2024)',
    ]);
  });

  it('keeps a sub-edition whose parent has no prints as a lone edition', () => {
    expect(layout([set('pdsk', 'dsk')])).toEqual(['pdsk (2024)']);
  });

  it('survives a parent cycle and an unknown date', () => {
    expect(layout([set('a', 'b', null), set('b', 'a', null)])).toHaveLength(2);
    expect(layout([set('lea', null, null)])).toEqual(['lea (-)']);
  });

  it('returns nothing for no editions', () => {
    expect(groupEditions([])).toEqual([]);
  });
});
