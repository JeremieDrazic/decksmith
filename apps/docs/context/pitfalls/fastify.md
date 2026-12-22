# Pitfalls — Fastify

---

## `FastifyPluginAsyncZod` vs `FastifyPluginCallbackZod`

**Mistake:** Using `FastifyPluginAsyncZod` even when the plugin has no top-level `await` (e.g. a
route file that only registers handlers synchronously).

**Why it's wrong:** An `async` function without `await` triggers a `require-await` warning. The
plugin doesn't need to be async if it only registers routes.

**Fix:** Use `FastifyPluginCallbackZod` + call `done()` at the end:

```typescript
const myRoutes: FastifyPluginCallbackZod = (app, _opts, done) => {
  app.get('/...', { schema: { ... } }, async (req, reply) => { ... });
  done();
};
```

Use `FastifyPluginAsyncZod` only when the plugin itself performs async operations at the root level
(e.g. DB connection, config loading).

---

## `eslint-disable` comments have no effect with Oxlint

**Mistake:** `// eslint-disable-next-line @typescript-eslint/require-await`

**Why it's wrong:** The project uses Oxlint, not ESLint. `eslint-disable` comments are silently
ignored — they suppress nothing.

**Fix:** Use `// oxlint-disable-next-line <rule>` for Oxlint, or better — fix the root cause (see
pitfall above).

## Browser PATCH requests need an explicit CORS method

Fastify CORS defaults did not include PATCH. An API injection test of a preferences route passed,
but the browser stopped at preflight and never sent the save. List supported methods explicitly with
the existing restricted origin, and test an OPTIONS request asking for PATCH. A real-stack journey
covers the actual cross-origin save (card viewer, 2026-12-22).

## Stored JSON casts do not prove an outgoing DTO

Legacy synced prices used provider snake_case while the response schema required camelCase and
explicit nulls. Casting Prisma JSON to the DTO let unit tests pass but made real card details fail
response serialization. Map both persisted representations at the API boundary, and include a real
stored-shape HTTP regression. Do not repair this by weakening the response schema.
