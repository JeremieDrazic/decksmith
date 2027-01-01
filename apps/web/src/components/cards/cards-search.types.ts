import type { z } from 'zod';

import type { cardsSearchSchema } from './cards-search-schema/cards-search-schema';

/** The validated URL search params of `/cards`: the browse state, as the route holds it. */
export type CardsSearch = z.infer<typeof cardsSearchSchema>;
