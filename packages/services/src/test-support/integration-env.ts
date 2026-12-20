// Vitest setup for the services integration tests (#143 §5). Runs before any test file — and so
// before `@decksmith/db` is imported, which reads DATABASE_URL at module load and creates the
// Prisma client eagerly.
//
// Two jobs:
//   1. Make DATABASE_URL available. In CI the job sets it on the environment (the Postgres service
//      container). Locally it is usually only in the root .env, which Vitest does not load into
//      process.env — so read it ourselves when the shell did not provide it.
//   2. Refuse any non-local host. These tests seed and delete rows; pointed at a shared/production
//      database one run could corrupt real data. The only allowed hosts are the throwaway ones:
//      127.0.0.1 / localhost / ::1 (the CI container and the local Supabase stack). Same guard as
//      scripts/assert-local-db.mjs, for the same reason.

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const LOCAL_HOSTS = new Set(['127.0.0.1', 'localhost', '::1']);

/** Reads DATABASE_URL from the repo-root .env (four levels up from this file). */
function readFromDotenv(): string {
  try {
    const envPath = resolve(import.meta.dirname, '..', '..', '..', '..', '.env');
    const line = readFileSync(envPath, 'utf8')
      .split('\n')
      .find((l) => l.trimStart().startsWith('DATABASE_URL='));
    if (!line) return '';
    return line
      .slice(line.indexOf('=') + 1)
      .trim()
      .replaceAll(/^["']|["']$/g, '');
  } catch {
    return '';
  }
}

const url = process.env['DATABASE_URL'] ?? readFromDotenv();

let host = '';
try {
  host = new URL(url).hostname;
} catch {
  host = '';
}

if (!LOCAL_HOSTS.has(host)) {
  const target = host === '' ? 'an unset or unparseable DATABASE_URL' : `"${host}"`;
  throw new Error(
    `Refusing to run integration tests against ${target}. They seed and delete rows, so they run ` +
      `only against a throwaway local Postgres (DATABASE_URL host 127.0.0.1 / localhost / ::1) — ` +
      `the CI service container or your local Supabase stack. Point DATABASE_URL at one of those.`
  );
}

process.env['DATABASE_URL'] = url;

// `@decksmith/db` exposes a single entry point, so importing `prisma` also constructs the Supabase
// admin client, which throws at import time if these are unset. The integration tests never touch
// Supabase (they exercise Prisma SQL only), so harmless placeholders are enough to let the module
// load — never real credentials.
process.env['SUPABASE_URL'] ??= 'http://localhost:54321';
process.env['SUPABASE_SERVICE_ROLE_KEY'] ??= 'integration-test-placeholder';
