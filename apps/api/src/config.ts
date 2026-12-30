import path from 'node:path';

import { config as loadEnv } from 'dotenv';
import { z } from 'zod';

loadEnv({ path: path.resolve(import.meta.dirname, '../../../.env') });

const EnvSchema = z.object({
  PORT: z.coerce.number().default(3100),
  // Optional: the effective default is computed below, because it depends on NODE_ENV.
  HOST: z.string().optional(),
  // Defaults to 'production' so cookies are always secure: true unless explicitly overridden.
  // Set NODE_ENV=development in .env for local development.
  NODE_ENV: z.enum(['development', 'production', 'test']).default('production'),
  DATABASE_URL: z.string().min(1),
  // Required by packages/db (Supabase client). Validated here so a missing value fails at
  // startup with a clear message, not with a deep stack trace from inside the db package.
  SUPABASE_URL: z.url(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  COOKIE_SECRET: z
    .string()
    .min(
      64,
      'COOKIE_SECRET must be at least 64 characters. Generate one with: openssl rand -base64 64'
    ),
  CORS_ORIGIN: z.string().default('http://localhost:3101'),
});

const parsed = EnvSchema.safeParse(process.env);

if (!parsed.success) {
  throw new Error(
    `Invalid environment variables:\n${JSON.stringify(z.treeifyError(parsed.error), null, 2)}`
  );
}

/**
 * Default bind host when HOST is not set explicitly.
 *
 * Dev → `::` (dual-stack: listens on both IPv6 `::1` and IPv4 `127.0.0.1`). The
 * web SSR fetches the API over `localhost`, which Node resolves to IPv6 `::1`
 * first; binding IPv4-only (`0.0.0.0`) would refuse that connection and surface
 * as an HTTPError during SSR. Prod keeps `0.0.0.0` — the proven Docker/Traefik
 * binding, and `::` can fail on hosts with IPv6 disabled.
 */
const defaultHost = parsed.data.NODE_ENV === 'development' ? '::' : '0.0.0.0';

export const config = {
  port: parsed.data.PORT,
  host: parsed.data.HOST ?? defaultHost,
  nodeEnv: parsed.data.NODE_ENV,
  databaseUrl: parsed.data.DATABASE_URL,
  cookieSecret: parsed.data.COOKIE_SECRET,
  corsOrigin: parsed.data.CORS_ORIGIN,
  // Off only on an explicit NODE_ENV=development (the default is production, so a missing value
  // keeps the limits): local work and the journey tests sign in many times an hour.
  rateLimitEnabled: parsed.data.NODE_ENV !== 'development',
} as const;
