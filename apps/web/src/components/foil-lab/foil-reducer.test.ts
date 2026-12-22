import { describe, expect, it } from 'vitest';
import { FOIL_LAB } from './foil-lab-config';
import { foilReducer } from './foil-reducer';
import type { FoilState } from './foil-lab.types';

describe('foilReducer', () => {
  it('switches materials without moving the card or light', () => {
    const state: FoilState = { ...FOIL_LAB.defaults, yaw: 40, light: -90 };
    expect(foilReducer(state, { type: 'finish', value: 'galaxy' })).toEqual({
      ...state,
      finish: 'galaxy',
    });
  });
  it('bounds mouse drags and zoom to the supported view', () => {
    expect(foilReducer(FOIL_LAB.defaults, { type: 'adjust', key: 'yaw', value: 500 }).yaw).toBe(65);
    expect(
      foilReducer(FOIL_LAB.defaults, { type: 'adjust', key: 'pitch', value: -500 }).pitch
    ).toBe(-45);
    expect(foilReducer(FOIL_LAB.defaults, { type: 'adjust', key: 'zoom', value: 0 }).zoom).toBe(
      0.75
    );
  });
  it('ignores non-finite range values', () => {
    for (const value of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      expect(foilReducer(FOIL_LAB.defaults, { type: 'adjust', key: 'light', value })).toBe(
        FOIL_LAB.defaults
      );
    }
  });
  it('compares nonfoil without losing the selected finish or mask', () => {
    const state: FoilState = { ...FOIL_LAB.defaults, finish: 'surge', mask: 'art' };
    const comparing = foilReducer(state, { type: 'compare' });
    expect(comparing).toEqual({ ...state, comparing: true });
    expect(foilReducer(comparing, { type: 'compare' })).toEqual(state);
  });
  it('resets the experiment while preserving the chosen reference image', () => {
    const state: FoilState = {
      ...FOIL_LAB.defaults,
      sample: 'titan',
      yaw: 60,
      showMask: true,
      comparing: true,
    };
    expect(foilReducer(state, { type: 'reset' })).toEqual({
      ...FOIL_LAB.defaults,
      sample: 'titan',
    });
  });
});
