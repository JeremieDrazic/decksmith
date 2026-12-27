import type { ReactNode } from 'react';

/** One choice of a searchable selector: a stable key, a visible label, an optional decorative icon. */
export type SearchOption = { value: string; label: string; icon?: ReactNode };
