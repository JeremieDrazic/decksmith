import baseConfig from '@decksmith/config/vitest/base';
import { defineConfig, mergeConfig } from 'vitest/config';
export default mergeConfig(
  baseConfig,
  defineConfig({
    test: { exclude: ['**/node_modules/**', '**/dist/**', '**/*.integration.test.ts'] },
  })
);
