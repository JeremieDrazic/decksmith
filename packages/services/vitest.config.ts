import baseConfig from '@decksmith/config/vitest/base';
import { defineConfig, mergeConfig } from 'vitest/config';

/**
 * Unit tests for `packages/services` (mocked Prisma, no infrastructure).
 *
 * Integration tests (`*.integration.test.ts`) are excluded here — they need a real Postgres and run
 * through `vitest.integration.config.ts` (`pnpm test:integration`), their own CI job, never
 * `pnpm verify`. See apps/docs/agents/testing.md and ADR-0006 / test-strategy.md.
 */
export default mergeConfig(
  baseConfig,
  defineConfig({
    test: {
      exclude: ['**/node_modules/**', '**/dist/**', '**/*.integration.test.ts'],
    },
  })
);
