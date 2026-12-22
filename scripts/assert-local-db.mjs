// Refuses to run a destructive database command against anything but the local Supabase stack.
//
// Prefixed on the db:push / db:seed / db:migrate:dev scripts (see packages/db/package.json).
// Those commands rewrite or reset the schema; against the shared production database one slip
// could drop a column or data with no history to recover from. Production schema changes go
// through committed migrations applied by the deploy (prisma migrate deploy), never these.
//
// The only allowed target is the local stack on 127.0.0.1 (see apps/docs/deployment/database.md).

import { readFileSync } from 'node:fs';
import path from 'node:path';

const LOCAL_HOSTS = new Set(['127.0.0.1', 'localhost', '::1']);

// DATABASE_URL reaches Prisma through prisma.config.ts (dotenv), not the shell, so it is usually
// absent from process.env when this guard runs first. Read the root .env ourselves, with the
// shell environment taking precedence when it is set.
function resolveDatabaseUrl() {
  if (process.env['DATABASE_URL']) return process.env['DATABASE_URL'];
  try {
    const envPath = path.resolve(import.meta.dirname, '..', '.env');
    const line = readFileSync(envPath, 'utf8')
      .split('\n')
      .find((l) => l.trimStart().startsWith('DATABASE_URL='));
    return line
      ? line
          .slice(line.indexOf('=') + 1)
          .trim()
          .replaceAll(/^["']|["']$/g, '')
      : '';
  } catch {
    return '';
  }
}

const url = resolveDatabaseUrl();

let host = '';
try {
  host = new URL(url).hostname;
} catch {
  host = '';
}

if (!LOCAL_HOSTS.has(host)) {
  const target = host === '' ? 'an unset or unparseable DATABASE_URL' : `"${host}"`;
  process.stderr.write(
    `\n✖ Refusing to run a destructive database command against ${target}.\n\n` +
      `  db:push / db:seed / db:migrate:dev are allowed ONLY against the local Supabase stack\n` +
      `  (DATABASE_URL host 127.0.0.1 / localhost). Point your .env at the local stack, or apply\n` +
      `  production schema changes through a committed migration instead.\n\n` +
      `  See apps/docs/deployment/database.md.\n\n`
  );
  // Last statement in the script, so setting the code (rather than process.exit) still exits 1
  // and short-circuits the `&&` chain in the db scripts — without tripping no-process-exit.
  process.exitCode = 1;
}
