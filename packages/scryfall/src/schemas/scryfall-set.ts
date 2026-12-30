import { z } from 'zod';

/**
 * One Scryfall `set` object (an MTG edition), as `GET /sets` returns it.
 *
 * The ingestion boundary for the sets reference table (ADR-0036): it validates the raw snake_case
 * payload. Only the fields we read are declared — Zod strips the rest, so the schema survives
 * Scryfall adding fields. `set_type` stays a plain string (Scryfall adds types); `parent_set_code`
 * and `released_at` are absent on some sets.
 */
export const ScryfallSetSchema = z.object({
  code: z.string(),
  name: z.string(),
  set_type: z.string(),
  parent_set_code: z.string().optional(),
  released_at: z.string().optional(),
  icon_svg_uri: z.string(),
});

export type ScryfallSet = z.infer<typeof ScryfallSetSchema>;
