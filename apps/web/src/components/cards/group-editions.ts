import type { CardSet } from '@decksmith/schema/card/sets';

/** One edition as the picker lists it: the set, and the heading or the year shown with it. */
export type EditionEntry = {
  set: CardSet;
  /** The heading this set sits under: its main edition, named, with its year. */
  group?: { key: string; label: string; detail?: string };
  /** The set's own year, for a set that heads no group and sits in none. */
  detail?: string;
};

/** Sub-edition chains are short (a set, its commander deck, that deck's tokens); this bounds a bad cycle. */
const MAX_DEPTH = 8;

/** The calendar year of a `YYYY-MM-DD` date, or nothing when the date is unknown. */
function yearOf(set: CardSet): string | undefined {
  return set.releasedAt?.slice(0, 4);
}

/**
 * Orders the editions for the picker, one level deep (ADR-0036 §5): a main edition with
 * sub-editions becomes a group headed by its name and year, listing the main edition first, then
 * its sub-editions; an edition with none stays a single entry with its year. A sub-edition joins
 * its topmost ancestor that is in the list (tokens of a commander deck sit under the main set); one
 * whose parent is absent (no prints) stands alone. Groups keep the list's order (newest first), at
 * their main edition's place.
 *
 * @param sets - The editions, in display order (the API sends them newest first).
 * @returns The entries in picker order.
 */
export function groupEditions(sets: readonly CardSet[]): EditionEntry[] {
  const byCode = new Map(sets.map((set) => [set.code, set]));
  // A parent cycle (bad data) would hide its members; a set caught in one stands alone.
  const rootOf = (set: CardSet): CardSet => {
    const seen = new Set([set]);
    let current = set;
    for (let depth = 0; depth < MAX_DEPTH; depth++) {
      const parent = current.parentCode ? byCode.get(current.parentCode) : undefined;
      if (!parent) return current;
      if (seen.has(parent)) return set;
      seen.add(parent);
      current = parent;
    }
    return current;
  };

  const children = new Map<string, CardSet[]>();
  for (const set of sets) {
    const root = rootOf(set);
    if (root !== set) children.set(root.code, [...(children.get(root.code) ?? []), set]);
  }

  const entries: EditionEntry[] = [];
  for (const set of sets) {
    if (rootOf(set) !== set) continue;
    const members = children.get(set.code);
    if (!members) {
      entries.push({ set, detail: yearOf(set) });
      continue;
    }
    const group = { key: set.code, label: set.name, detail: yearOf(set) };
    for (const member of [set, ...members]) entries.push({ set: member, group });
  }
  return entries;
}
