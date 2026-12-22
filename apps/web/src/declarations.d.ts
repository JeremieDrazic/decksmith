declare module '*.css';

// Vite replaces these with their literal value at build time, or `undefined` when unset.
// Typed here so `import.meta.env[...]` is `string | undefined`, not `any` (type-aware lint).
interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_APP_VERSION?: string;
  readonly VITE_SENTRY_DSN?: string;
}
