import baseConfig from '@decksmith/config/vitest/base';
import { defineConfig, mergeConfig } from 'vitest/config';
export default mergeConfig(
  baseConfig,
  defineConfig({
    test: {
      include: ['src/**/*.integration.test.ts'],
      setupFiles: ['./src/test-support/integration-env.ts'],
      fileParallelism: false,
    },
  })
);
