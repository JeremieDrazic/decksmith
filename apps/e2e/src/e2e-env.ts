// Environment for the journey tests (#143 §6). Loaded by playwright.config.ts (to build the
// webServer env) and by global-setup.ts (before @decksmith/db is imported, which reads DATABASE_URL
// and SUPABASE_URL at module load and constructs the Prisma + Supabase clients eagerly).
//
// Two jobs, the same shape as the §5 integration env:
//   1. Make the stack variables available. In CI the e2e job sets them on the environment (the
//      local Supabase stack started by `supabase start`). Locally they live in the root .env, which
//      neither Playwright nor Node loads into process.env — so read them ourselves when the shell
//      did not provide them.
//   2. Refuse any non-local host. These tests sign in, seed and delete rows. Pointed at a
//      shared/production database or auth server, one run could corrupt real data or real accounts.
//      The only allowed hosts are the throwaway local ones: 127.0.0.1 / localhost / ::1 (the CI
//      stack or the local Supabase stack). Same guard as scripts/assert-local-db.mjs and the §5
//      integration env, for the same reason — journey tests must never reach production.

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const LOCAL_HOSTS = new Set(['127.0.0.1', 'localhost', '::1']);

/** The stack variables the journey tests need, resolved and guarded. */
type E2eEnv = {
  databaseUrl: string;
  supabaseUrl: string;
  serviceRoleKey: string;
  cookieSecret: string;
  /** Base URL the browser and the web SSR use to reach the API (same host, so auth cookies stay same-site). */
  apiUrl: string;
};

/** Reads a single KEY=value from the repo-root .env (three levels up from this file). */
function readFromDotenv(key: string): string {
  try {
    const envPath = resolve(import.meta.dirname, '..', '..', '..', '.env');
    const line = readFileSync(envPath, 'utf8')
      .split('\n')
      .find((l) => l.trimStart().startsWith(`${key}=`));
    if (!line) return '';
    return line
      .slice(line.indexOf('=') + 1)
      .trim()
      .replaceAll(/^["']|["']$/g, '');
  } catch {
    return '';
  }
}

/** Reads an env var, falling back to the repo-root .env, then to the given default. */
function read(key: string, fallback = ''): string {
  const value = process.env[key] ?? '';
  if (value !== '') return value;
  const fromFile = readFromDotenv(key);
  return fromFile === '' ? fallback : fromFile;
}

/** The hostname of a URL, or '' when it does not parse. */
function hostOf(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return '';
  }
}

/** Throws unless the URL points at a throwaway local host. */
function assertLocal(label: string, url: string): void {
  const host = hostOf(url);
  if (LOCAL_HOSTS.has(host)) return;
  const target = host === '' ? `an unset or unparseable ${label}` : `"${host}"`;
  throw new Error(
    `Refusing to run journey tests against ${target}. They sign in, seed and delete rows, so they ` +
      `run only against a throwaway local stack (${label} host 127.0.0.1 / localhost / ::1) — the ` +
      `CI Supabase stack or your local one. Point ${label} at it (see .env.example).`
  );
}

/**
 * Resolves and guards the stack variables, and mirrors them onto `process.env` so a later
 * `@decksmith/db` import finds them. Throws if the database or auth host is not local.
 *
 * @returns The resolved, local-only stack variables.
 */
export function loadAndGuardLocalEnv(): E2eEnv {
  const databaseUrl = read('DATABASE_URL');
  const supabaseUrl = read('SUPABASE_URL');
  const serviceRoleKey = read('SUPABASE_SERVICE_ROLE_KEY');
  const cookieSecret = read('COOKIE_SECRET');
  const apiUrl = read('VITE_API_URL', 'http://localhost:3100');

  assertLocal('DATABASE_URL', databaseUrl);
  assertLocal('SUPABASE_URL', supabaseUrl);

  process.env['DATABASE_URL'] = databaseUrl;
  process.env['SUPABASE_URL'] = supabaseUrl;
  process.env['SUPABASE_SERVICE_ROLE_KEY'] = serviceRoleKey;

  return { databaseUrl, supabaseUrl, serviceRoleKey, cookieSecret, apiUrl };
}
