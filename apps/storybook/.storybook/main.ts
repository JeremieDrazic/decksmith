import { createRequire } from 'node:module';
import { mergeConfig } from 'vite';
import type { StorybookConfig } from '@storybook/react-vite';

import babel from '@rolldown/plugin-babel';
import tailwindcss from '@tailwindcss/vite';
import { reactCompilerPreset } from '@vitejs/plugin-react';

const require = createRequire(import.meta.url);

const config: StorybookConfig = {
  staticDirs: ['../public'],
  stories: [
    '../stories/**/*.mdx',
    '../stories/**/*.stories.@(ts|tsx)',
    {
      directory: '../../../packages/web-ui/src/design-system',
      titlePrefix: 'Design System',
      files: '**/*.stories.@(ts|tsx)',
    },
    '../../../packages/web-ui/src/!(design-system)/**/*.stories.@(ts|tsx)',
    '../../../packages/web-ui/src/ui/**/*.mdx',
    '../../web/src/**/*.mdx',
    '../../web/src/**/*.stories.@(ts|tsx)',
  ],
  addons: [
    '@storybook/addon-docs',
    '@storybook/addon-themes',
    '@storybook/addon-a11y',
    '@storybook/addon-vitest',
  ],
  framework: '@storybook/react-vite',
  viteFinal: (viteConfig) => {
    viteConfig.plugins ??= [];
    viteConfig.plugins.push(tailwindcss());
    // The same React Compiler pass as apps/web (ADR-0037), so the interaction tests run the code
    // the app ships.
    viteConfig.plugins.push(babel({ presets: [reactCompilerPreset()] }));
    // Dual packages (@decksmith/domain, …) expose a "source" export condition pointing at their
    // TS source alongside the compiled "import" → dist. Storybook never builds those packages, so
    // resolve them from source; without this, Vite hits the dist entry (absent) and fails.
    // Storybook owns staticDirs; a second Vite copy races the same build output.
    viteConfig.build ??= {};
    viteConfig.build.copyPublicDir = false;
    viteConfig.resolve ??= {};
    viteConfig.resolve.conditions = ['source', 'module', 'browser', 'development|production'];
    return mergeConfig(viteConfig, {
      resolve: {
        alias: {
          'storybook/test': require.resolve('storybook/test'),
          '@storybook/addon-docs/blocks': require.resolve('@storybook/addon-docs/blocks'),
        },
      },
    });
  },
};

export default config;
