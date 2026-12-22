// Ported from the reviewed reference (`prototypes/card-browser/card-aura.ts`): the decorative
// mana-colour gradient behind a card panel. Each colour has a scale of Tailwind gradient stops at
// decreasing opacities; `cardAura` picks the pair of stops for a given strength. Decorative tint
// only — never used for text, controls or collection status (DESIGN: `mtg-*` are not semantic).

const AURA = {
  W: [
    'from-mtg-white/20',
    'via-mtg-white/5',
    'from-mtg-white/50',
    'via-mtg-white/20',
    'from-mtg-white',
    'via-mtg-white',
    'from-mtg-white/30',
    'via-mtg-white/15',
    'to-mtg-white/5',
  ],
  U: [
    'from-mtg-blue/20',
    'via-mtg-blue/5',
    'from-mtg-blue/50',
    'via-mtg-blue/20',
    'from-mtg-blue',
    'via-mtg-blue',
    'from-mtg-blue/30',
    'via-mtg-blue/15',
    'to-mtg-blue/5',
  ],
  B: [
    'from-mtg-black/20',
    'via-mtg-black/5',
    'from-mtg-black/50',
    'via-mtg-black/20',
    'from-mtg-black',
    'via-mtg-black',
    'from-mtg-black/30',
    'via-mtg-black/15',
    'to-mtg-black/5',
  ],
  R: [
    'from-mtg-red/20',
    'via-mtg-red/5',
    'from-mtg-red/50',
    'via-mtg-red/20',
    'from-mtg-red',
    'via-mtg-red',
    'from-mtg-red/30',
    'via-mtg-red/15',
    'to-mtg-red/5',
  ],
  G: [
    'from-mtg-green/20',
    'via-mtg-green/5',
    'from-mtg-green/50',
    'via-mtg-green/20',
    'from-mtg-green',
    'via-mtg-green',
    'from-mtg-green/30',
    'via-mtg-green/15',
    'to-mtg-green/5',
  ],
  C: [
    'from-mtg-colorless/20',
    'via-mtg-colorless/5',
    'from-mtg-colorless/50',
    'via-mtg-colorless/20',
    'from-mtg-colorless',
    'via-mtg-colorless',
    'from-mtg-colorless/40',
    'via-mtg-colorless/25',
    'to-mtg-colorless/15',
  ],
} as const;

/**
 * Builds the gradient-stop classes for a card's mana aura.
 *
 * @param colors - The card's colours (WUBRG); 3+ colours use the multicolour tint.
 * @param strength - How strong the tint is: `soft` (default), `ribbon`, `line`, or `panel`
 *   (the full-panel background used by the gallery cells).
 * @returns The `from-*`/`via-*`/`to-*` Tailwind classes for a `bg-linear-*` gradient.
 */
export function cardAura(
  colors: readonly string[],
  strength: 'soft' | 'ribbon' | 'line' | 'panel' = 'soft'
): string {
  if (colors.length > 2 && strength === 'panel') {
    return 'from-mtg-multi/30 via-mtg-multi/15 to-mtg-multi/5';
  }
  if (colors.length > 2) {
    return strength === 'soft'
      ? 'from-mtg-multi/20 via-mtg-multi/5 to-transparent'
      : strength === 'line'
        ? 'from-mtg-multi via-mtg-multi to-transparent'
        : 'from-mtg-multi/50 via-mtg-multi/20 to-transparent';
  }
  const first = AURA[(colors.at(0) ?? 'C') as keyof typeof AURA] ?? AURA.C;
  const second = AURA[(colors.at(1) ?? colors.at(0) ?? 'C') as keyof typeof AURA] ?? AURA.C;
  if (strength === 'panel') {
    return `${first[6]} ${second[7]} ${second[8]}`;
  }
  const offset = strength === 'soft' ? 0 : strength === 'line' ? 4 : 2;
  return `${first[offset] ?? ''} ${second[offset + 1] ?? ''} to-transparent`;
}
