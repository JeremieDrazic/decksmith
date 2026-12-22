import poolImage from './assets/breeding-pool.jpg';
import titanImage from './assets/inferno-titan.jpg';
import type { FoilState } from './foil-lab.types';

export const FOIL_LAB = {
  defaults: {
    finish: 'traditional',
    mask: 'surface',
    sample: 'pool',
    yaw: -16,
    pitch: -12,
    light: -30,
    elevation: 35,
    strength: 65,
    zoom: 1,
    showMask: false,
    comparing: false,
  } satisfies FoilState,
  ranges: {
    yaw: { min: -65, max: 65, step: 1, label: 'Turn', unit: '°' },
    pitch: { min: -45, max: 45, step: 1, label: 'Tilt', unit: '°' },
    light: { min: -180, max: 180, step: 1, label: 'Light direction', unit: '°' },
    elevation: { min: 15, max: 80, step: 1, label: 'Light height', unit: '°' },
    strength: { min: 0, max: 100, step: 1, label: 'Foil strength', unit: '%' },
    zoom: { min: 0.75, max: 1.3, step: 0.05, label: 'Zoom', unit: '×' },
  },
  finishes: {
    nonfoil: { id: 0, label: 'Nonfoil', description: 'Paper and ink, with a soft reflection.' },
    traditional: {
      id: 1,
      label: 'Traditional',
      description: 'A smooth iridescent sheen that follows the light.',
    },
    etched: {
      id: 2,
      label: 'Etched',
      description: 'A satin metallic finish with fine, fixed grain.',
    },
    surge: { id: 3, label: 'Surge', description: 'Rippling bands of color across the surface.' },
    galaxy: {
      id: 4,
      label: 'Galaxy',
      description: 'A field of reflective flecks and larger circular motifs.',
    },
  },
  masks: {
    surface: { id: 0, label: 'Whole surface' },
    frame: { id: 1, label: 'Generic frame' },
    art: { id: 2, label: 'Generic artwork window' },
  },
  samples: {
    pool: {
      image: poolImage,
      imageSize: [672, 936],
      // Visible artwork between the borderless title and type bars, in source pixels.
      windows: { art: [0, 103, 672, 651], text: [40, 716, 623, 867] },
      name: 'Breeding Pool',
      edition: 'Unfinity · 286',
      artist: 'Bruce Brenneise',
      source: 'https://scryfall.com/card/unf/286/breeding-pool',
    },
    titan: {
      image: titanImage,
      imageSize: [672, 936],
      windows: { art: [54, 110, 618, 524], text: [50, 585, 620, 845] },
      name: 'Inferno Titan',
      edition: 'Magic 2011 · 146',
      artist: 'Kev Walker',
      source: 'https://scryfall.com/card/m11/146/inferno-titan',
    },
  },
} as const;
