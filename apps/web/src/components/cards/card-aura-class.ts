/**
 * The decorative mana-colour aura span placed behind a card panel: it fills the panel
 * (`absolute inset-0`), sits behind the content (`-z-10`), and follows the panel's rounding
 * so the gradient never spills past the rounded corners — which is why the panel needs no
 * `overflow-hidden`. Append the colour stops from {@link cardAura} to complete the gradient.
 * Shared by the gallery tile and the mobile list row so their aura cannot drift.
 */
export const CARD_AURA_CLASS = 'absolute inset-0 -z-10 rounded-surface bg-linear-to-br';
