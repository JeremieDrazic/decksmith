import { Prisma, prisma } from '@decksmith/db';

import type { SetRow } from './set-row.types.js';

/** One parameterized VALUES tuple for a set row (order matches the INSERT column list). */
function setRow(row: SetRow): Prisma.Sql {
  return Prisma.sql`(
    ${row.code}, ${row.name}, ${row.setType}, ${row.parentSetCode}, ${row.releasedAt},
    ${row.iconViewBox}, ${JSON.stringify(row.iconPaths)}::jsonb, ${row.iconSourceUri}, now()
  )`;
}

/**
 * Upserts every set in one `INSERT … ON CONFLICT (code)` statement (a thousand small rows), the
 * same bulk pattern as the card tables (#115). `updated_at` has no Postgres default (Prisma's
 * `@updatedAt` is client-side), so it is set inline; `created_at` keeps its default and is never
 * touched on conflict.
 *
 * @param rows - One row per set
 */
export async function bulkUpsertSets(rows: SetRow[]): Promise<void> {
  if (rows.length === 0) {
    return;
  }
  await prisma.$executeRaw`
    INSERT INTO sets (
      code, name, set_type, parent_set_code, released_at,
      icon_view_box, icon_paths, icon_source_uri, updated_at
    )
    VALUES ${Prisma.join(rows.map((row) => setRow(row)))}
    ON CONFLICT (code) DO UPDATE SET
      name = EXCLUDED.name, set_type = EXCLUDED.set_type,
      parent_set_code = EXCLUDED.parent_set_code, released_at = EXCLUDED.released_at,
      icon_view_box = EXCLUDED.icon_view_box, icon_paths = EXCLUDED.icon_paths,
      icon_source_uri = EXCLUDED.icon_source_uri, updated_at = EXCLUDED.updated_at
  `;
}
