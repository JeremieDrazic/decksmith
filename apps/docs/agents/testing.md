# Testing

- Every exported function gets a colocated `.test.ts` **in the same session** as its implementation,
  in every layer: `domain`, `utils`, `services`, `web-ui`, `api-client`, `apps/api`.
- Minimum: the ordinary case and two that are not (absent input, invalid value, a likely misuse).
- Every component gets a story. `Playground` is the first export of every `*.stories.tsx`. Stories
  run interaction and accessibility checks in CI.

> Why: in session 17, `parseThemeFromCookieString` had no test. Its misuse in `$getServerTheme` went
> undetected until end-to-end testing in the browser.
