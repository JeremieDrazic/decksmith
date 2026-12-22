import baseConfig from '@decksmith/config/vitest/base';
import { defineConfig, mergeConfig } from 'vitest/config';

/**
 * Integration tests for `packages/services`: the `$queryRaw` / `Prisma.sql` queries run against a
 * REAL Postgres, because mocked Prisma can only prove we called it — not that the SQL is valid, that
 * the full-text / trigram / array / JSON operators behave, or that pagination is stable (#143 §5).
 *
 * Only `*.integration.test.ts` files. They require `DATABASE_URL` to point at a throwaway Postgres
 * (the CI service container, or your local Supabase stack) — never production: `integration-env.ts`
 * loads and guards it before any `@decksmith/db` import. Not part of `pnpm verify` (that stays
 * infra-free); run with `pnpm test:integration`, and in CI as a dedicated job.
 *
 * `fileParallelism: false`: integration test files share the one database and seed/tear down their
 * own fixtures, so they must run one after another, never concurrently.
 */
export default mergeConfig(
  baseConfig,
  defineConfig({
    test: {
      include: ['**/*.integration.test.ts'],
      setupFiles: ['./src/test-support/integration-env.ts'],
      fileParallelism: false,
    },
  })
);
