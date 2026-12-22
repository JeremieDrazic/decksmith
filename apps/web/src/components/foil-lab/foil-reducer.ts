import { FOIL_LAB } from './foil-lab-config';
import type { FoilAction, FoilState } from './foil-lab.types';

/** Keeps lab controls within the shader's supported ranges; reset preserves the reference card. */
export function foilReducer(state: FoilState, action: FoilAction): FoilState {
  switch (action.type) {
    case 'adjust': {
      if (!Number.isFinite(action.value)) return state;
      const { min, max } = FOIL_LAB.ranges[action.key];
      return { ...state, [action.key]: Math.min(max, Math.max(min, action.value)) };
    }
    case 'finish': {
      return { ...state, finish: action.value };
    }
    case 'mask': {
      return { ...state, mask: action.value };
    }
    case 'sample': {
      return { ...state, sample: action.value };
    }
    case 'compare': {
      return { ...state, comparing: !state.comparing };
    }
    case 'showMask': {
      return { ...state, showMask: !state.showMask };
    }
    case 'reset': {
      return { ...FOIL_LAB.defaults, sample: state.sample };
    }
  }
}
