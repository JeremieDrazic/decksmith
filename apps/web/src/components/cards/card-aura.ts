// The decorative mana-colour gradient behind a card panel. Each of a card's colours must be
// visible, so the stops are placed from the card's actual colours: a single colour fades to faint,
// two colours blend corner to corner, three span the diagonal. Four or five colours fall back to
// the gold multicolour tint (too many to read as distinct bands). Decorative only — never used for
// text, controls or collection status (DESIGN: `mtg-*` are not semantic tokens).
//
// The classes are written out in full (never built by concatenation) so Tailwind's scanner sees
// each one and generates it.

type Stops = {
  /** First stop, for a mono card and the start of a blend. */
  from: string;
  /** Middle stop of a mono fade. */
  via: string;
  /** Last stop of a mono fade. */
  to: string;
  /** End stop when this colour closes a two- or three-colour blend. */
  end: string;
  /** Middle stop when this colour sits between two others. */
  mid: string;
};

const PANEL = {
  W: {
    from: 'from-mtg-white/40',
    via: 'via-mtg-white/20',
    to: 'to-mtg-white/10',
    end: 'to-mtg-white/42',
    mid: 'via-mtg-white/30',
  },
  U: {
    from: 'from-mtg-blue/40',
    via: 'via-mtg-blue/20',
    to: 'to-mtg-blue/10',
    end: 'to-mtg-blue/42',
    mid: 'via-mtg-blue/30',
  },
  B: {
    from: 'from-mtg-black/48',
    via: 'via-mtg-black/26',
    to: 'to-mtg-black/14',
    end: 'to-mtg-black/50',
    mid: 'via-mtg-black/36',
  },
  R: {
    from: 'from-mtg-red/40',
    via: 'via-mtg-red/20',
    to: 'to-mtg-red/10',
    end: 'to-mtg-red/42',
    mid: 'via-mtg-red/30',
  },
  G: {
    from: 'from-mtg-green/40',
    via: 'via-mtg-green/20',
    to: 'to-mtg-green/10',
    end: 'to-mtg-green/42',
    mid: 'via-mtg-green/30',
  },
  C: {
    from: 'from-mtg-colorless/40',
    via: 'via-mtg-colorless/24',
    to: 'to-mtg-colorless/14',
    end: 'to-mtg-colorless/42',
    mid: 'via-mtg-colorless/30',
  },
} satisfies Record<string, Stops>;

const MULTI = 'from-mtg-multi/40 via-mtg-multi/25 to-mtg-multi/12';

/**
 * Builds the gradient-stop classes for a card's mana aura, to put behind a
 * `bg-linear-*` gradient. Every colour the card has is placed on the gradient so it
 * reads; unknown colour codes are ignored.
 *
 * @param colors - The card's colours (WUBRG). Empty (colourless) uses the neutral tint;
 *   four or more colours use the gold multicolour tint.
 * @returns The `from-*`/`via-*`/`to-*` Tailwind classes for the gradient.
 */
export function cardAura(colors: readonly string[]): string {
  const [first, second, third, fourth] = colors.filter((c): c is keyof typeof PANEL => c in PANEL);

  if (first === undefined) {
    return `${PANEL.C.from} ${PANEL.C.via} ${PANEL.C.to}`;
  }
  if (second === undefined) {
    const c = PANEL[first];
    return `${c.from} ${c.via} ${c.to}`;
  }
  if (third === undefined) {
    return `${PANEL[first].from} ${PANEL[second].end}`;
  }
  if (fourth === undefined) {
    return `${PANEL[first].from} ${PANEL[second].mid} ${PANEL[third].end}`;
  }
  return MULTI;
}
