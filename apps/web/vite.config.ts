import { sentryVitePlugin } from '@sentry/vite-plugin';
import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import babel from '@rolldown/plugin-babel';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { nitro } from 'nitro/vite';
import { defineConfig } from 'vite';

const sentryAuthToken = process.env['SENTRY_AUTH_TOKEN'];

export default defineConfig({
  // Pin the dev server to 3101 — the decksmith dev range is 31xx (API 3100, web 3101),
  // kept clear of the sibling la-chapelle project on 3000/3001 so both run at once.
  // The API's dev CORS_ORIGIN default allows http://localhost:3101.
  server: {
    port: 3101,
  },
  // Emit hidden source maps (no //# sourceMappingURL comment in the shipped JS): the
  // plugin uploads them to GlitchTip, then deletes the .map files, so they're never
  // served publicly. Un-minified stacks appear in GlitchTip, not in the browser.
  build: {
    sourcemap: 'hidden',
  },
  plugins: [
    tanstackStart({
      tsr: {
        quoteStyle: 'single',
        semicolons: true,
      },
    }),
    react(),
    // React Compiler (ADR-0037): memoises components and hooks at build time. Client bundles only;
    // `pnpm compiler:ratchet` fails if it starts skipping components.
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
    // Keep React out of the server bundle: nitro inlines `import 'react'`, but a CommonJS
    // dependency (`use-sync-external-store`, under Base UI's Select) still loads React with a
    // runtime `require`, which nitro cannot rewrite (nitrojs/nitro#4171, #4365). Two React
    // copies then crash SSR ("reading 'useSyncExternalStore'"). Tracing react + react-dom copies
    // them once into .output/server/node_modules, where both the imports and the require land.
    nitro({ traceDeps: ['react', 'react-dom'] }),
    // Must be last. No-op unless SENTRY_AUTH_TOKEN is present (i.e. CI prod builds),
    // so local dev builds skip the upload entirely. org/project are non-sensitive;
    // url (the monitoring domain) and the token come from CI secrets. Release name
    // matches VITE_APP_VERSION, the same value Sentry.init reports at runtime.
    sentryVitePlugin({
      disable: !sentryAuthToken,
      authToken: sentryAuthToken,
      url: process.env['SENTRY_URL'],
      org: 'jerem',
      project: 'decksmith-web',
      release: { name: process.env['VITE_APP_VERSION'] },
      sourcemaps: {
        filesToDeleteAfterUpload: ['**/*.map'],
      },
    }),
  ],
});
