import type { SetIconPath } from '@decksmith/scryfall';

/** A stored set's icon state — what the sync reads back to decide whether to re-fetch its icon. */
export type StoredSetIcon = {
  code: string;
  iconSourceUri: string | null;
  iconViewBox: string | null;
  iconPaths: SetIconPath[];
};

/** One row of the `sets` table as the sync writes it (ADR-0036). */
export type SetRow = {
  code: string;
  name: string;
  setType: string;
  parentSetCode: string | null;
  releasedAt: Date | null;
  iconViewBox: string | null;
  iconPaths: SetIconPath[];
  /** The icon URI the stored icon came from; `null` when its fetch failed, so the next run retries. */
  iconSourceUri: string | null;
};
