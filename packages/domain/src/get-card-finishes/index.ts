import type { CardFinishOption } from './card-finish.types.js';

const SPECIAL: Record<string, Omit<CardFinishOption, 'finish'>> = {
  surgefoil: { label: 'Surge foil', material: 'surge' },
  galaxyfoil: { label: 'Galaxy foil', material: 'galaxy' },
  halofoil: { label: 'Halo foil', material: null },
  textured: { label: 'Textured foil', material: null },
  confettifoil: { label: 'Confetti foil', material: null },
  fracturefoil: { label: 'Fracture foil', material: null },
  manafoil: { label: 'Mana foil', material: null },
  dragonscalefoil: { label: 'Dragonscale foil', material: null },
  doublerainbow: { label: 'Double rainbow foil', material: null },
  rainbowfoil: { label: 'Rainbow foil', material: null },
  oilslick: { label: 'Oil slick foil', material: null },
  gilded: { label: 'Gilded foil', material: null },
  raisedfoil: { label: 'Raised foil', material: null },
  stepandcompleat: { label: 'Step-and-compleat foil', material: null },
  ripplefoil: { label: 'Ripple foil', material: null },
  silverfoil: { label: 'Silver foil', material: null },
};
// Unknown flags conservatively disable the foil renderer instead of guessing its treatment.
const ORDINARY = new Set([
  'boosterfun',
  'prerelease',
  'promopack',
  'release',
  'buyabox',
  'fnm',
  'judgegift',
  'planeswalkerdeck',
  'starterdeck',
  'convention',
  'wizardsplaynetwork',
]);

/** Resolve only finishes of this printing; known availability is separate from renderer support. */
export function getCardFinishes(print: {
  finishes: readonly string[];
  promoTypes: readonly string[] | null;
}): CardFinishOption[] {
  return [...new Set(print.finishes)].map((finish) => {
    if (finish === 'nonfoil') return { finish, label: 'Nonfoil', material: 'nonfoil' };
    if (finish === 'etched') return { finish, label: 'Etched foil', material: 'etched' };
    if (finish !== 'foil') return { finish, label: finish, material: null };
    if (print.promoTypes === null) return { finish, label: 'Foil', material: null };
    const special = print.promoTypes.filter((tag) => Object.hasOwn(SPECIAL, tag));
    if (
      special.length === 1 &&
      print.promoTypes.every((tag) => Object.hasOwn(SPECIAL, tag) || ORDINARY.has(tag))
    ) {
      const treatment = SPECIAL[special[0] ?? ''];
      if (treatment) return { finish, ...treatment };
    }
    if (print.promoTypes.every((tag) => ORDINARY.has(tag)))
      return { finish, label: 'Traditional foil', material: 'traditional' };
    return { finish, label: 'Foil', material: null };
  });
}
