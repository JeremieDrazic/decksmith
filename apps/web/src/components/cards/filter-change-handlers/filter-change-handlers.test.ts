import { describe, expect, it, vi } from 'vitest';

import { filterChangeHandlers } from './filter-change-handlers';

describe('filterChangeHandlers', () => {
  it('sends only the changed dimension', () => {
    const onChange = vi.fn();
    filterChangeHandlers(onChange).sets(['fdn', 'blb']);
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ sets: ['fdn', 'blb'] });
  });

  it('sends both bounds of the mana value, so a cleared bound leaves the filter', () => {
    const onChange = vi.fn();
    filterChangeHandlers(onChange).mana({ cmcMin: 3 });
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ cmcMin: 3, cmcMax: undefined });
  });

  it('turns an empty Oracle text into no filter', () => {
    const onChange = vi.fn();
    const change = filterChangeHandlers(onChange);
    change.oracle('');
    change.oracle('draw a card');
    expect(onChange.mock.calls).toEqual([[{ oracle: undefined }], [{ oracle: 'draw a card' }]]);
  });

  it('turns an empty keyword list into no filter, and leaves the operator alone', () => {
    const onChange = vi.fn();
    const change = filterChangeHandlers(onChange);
    change.keywords([]);
    change.keywordsOp('and');
    expect(onChange.mock.calls).toEqual([[{ keywords: undefined }], [{ keywordsOp: 'and' }]]);
  });

  it('passes every other dimension through under its own field', () => {
    const onChange = vi.fn();
    const change = filterChangeHandlers(onChange);
    change.colors(['R']);
    change.identity(['G']);
    change.rarities(['rare']);
    change.formats(['modern']);
    change.finishes(['foil']);
    change.cardType(['Creature']);
    change.cardTypeOp('or');
    expect(onChange.mock.calls.map(([patch]) => patch)).toEqual([
      { colors: ['R'] },
      { identity: ['G'] },
      { rarities: ['rare'] },
      { formats: ['modern'] },
      { finishes: ['foil'] },
      { cardType: ['Creature'] },
      { cardTypeOp: 'or' },
    ]);
  });
});
