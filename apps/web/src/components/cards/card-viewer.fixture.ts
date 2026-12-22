import type { ComponentProps } from 'react';
import { FOIL_LAB } from '../foil-lab/foil-lab-config';
import type { CardViewer } from './CardViewer';

const image = FOIL_LAB.samples.titan.image;
export const VIEWER_SAMPLE = {
  name: 'Inferno Titan',
  preferences: { automatic: false, interaction: 'drag' },
  print: {
    id: '11111111-1111-4111-8111-111111111111',
    finishes: ['nonfoil', 'foil'],
    promoTypes: [],
    imageUris: {
      front: {
        small: image,
        normal: image,
        large: image,
        png: image,
        artCrop: image,
        borderCrop: image,
      },
    },
  },
} satisfies ComponentProps<typeof CardViewer>;
