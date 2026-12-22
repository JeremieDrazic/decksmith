import { describe, expect, it } from 'vitest';
import { getCardFinishes } from './index.js';

describe('getCardFinishes', () => {
  it('never invents foil or etched availability for a nonfoil-only print', () => {
    expect(getCardFinishes({ finishes: ['nonfoil'], promoTypes: ['surgefoil'] })).toEqual([
      { finish: 'nonfoil', label: 'Nonfoil', material: 'nonfoil' },
    ]);
  });
  it('resolves known ordinary and etched finishes independently', () => {
    expect(
      getCardFinishes({ finishes: ['foil', 'etched'], promoTypes: [] }).map((f) => f.material)
    ).toEqual(['traditional', 'etched']);
  });
  it('maps supported special foils without offering an additional traditional foil', () => {
    expect(
      getCardFinishes({ finishes: ['nonfoil', 'foil'], promoTypes: ['boosterfun', 'galaxyfoil'] })
    ).toEqual([
      { finish: 'nonfoil', label: 'Nonfoil', material: 'nonfoil' },
      { finish: 'foil', label: 'Galaxy foil', material: 'galaxy' },
    ]);
  });
  it('keeps unsynced metadata distinct from a known empty array', () => {
    expect(getCardFinishes({ finishes: ['foil'], promoTypes: null })[0]?.material).toBeNull();
    expect(getCardFinishes({ finishes: ['foil'], promoTypes: [] })[0]?.material).toBe(
      'traditional'
    );
  });
  it('keeps unsupported, unknown and ambiguous treatments static', () => {
    for (const promoTypes of [
      ['textured'],
      ['future-treatment'],
      ['constructor'],
      ['toString'],
      ['__proto__'],
      ['galaxyfoil', 'surgefoil'],
      ['surgefoil', 'unknown'],
    ]) {
      expect(getCardFinishes({ finishes: ['foil'], promoTypes })[0]?.material).toBeNull();
    }
  });
  it('does not borrow availability from another printing or invent an empty finish', () => {
    expect(getCardFinishes({ finishes: [], promoTypes: [] })).toEqual([]);
    expect(getCardFinishes({ finishes: ['foil', 'foil'], promoTypes: ['surgefoil'] })).toHaveLength(
      1
    );
  });
});
