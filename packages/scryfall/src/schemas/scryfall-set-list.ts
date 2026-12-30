import { z } from 'zod';
import { ScryfallSetSchema } from './scryfall-set.js';

/**
 * One page of Scryfall's `GET /sets` list. Today every set fits on one page, but the endpoint is a
 * paginated `list` object, so the client follows `next_page` while `has_more` is true.
 */
export const ScryfallSetListSchema = z.object({
  data: z.array(ScryfallSetSchema),
  has_more: z.boolean(),
  next_page: z.string().optional(),
});
