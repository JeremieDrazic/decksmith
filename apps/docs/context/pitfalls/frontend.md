# Frontend Pitfalls & Conventions

Mistakes to avoid and conventions to follow when writing React/TanStack code in `apps/web` and
`packages/web-ui`.

---

## File Structure — TanStack Router routes

**Component before Route export.** Define the component first, then register it in the route. The
`Route` export is the routing metadata — it should come last.

```tsx
// ✅ correct
function LoginPage() { ... }
export const Route = createFileRoute('/login')({ component: LoginPage })

// ❌ wrong — routing metadata before the component
export const Route = createFileRoute('/login')({ component: LoginPage })
function LoginPage() { ... }
```

## Native controls — default props must not override caller props

`IconButton` accepted the native `type` prop but rendered `type="button"` after `{...props}`,
silently overriding `type="submit"` and preventing form submission even when idle.

Put overridable defaults before the prop spread; keep component-owned state attributes after it. For
example: `<button type="button" {...props} aria-busy={isLoading || undefined}>`. Verify both idle
submission and loading-time prevention, including implicit submission via Enter.

**`<ScrollRestoration />` is deprecated — use the router option instead.** Pass
`scrollRestoration: true` to `createRouter` in `router.tsx`. The component variant is deprecated
since TanStack Router 1.170.

```ts
// ✅ correct
createRouter({ routeTree, scrollRestoration: true })

// ❌ deprecated
import { ScrollRestoration } from '@tanstack/react-router'
<ScrollRestoration />
```

---

**`createFileRoute` is required even for empty shells.** TanStack Router discovers routes by
scanning for a `Route` export with `createFileRoute`. Without it the file is invisible to the router
and never added to `routeTree.gen.ts`.

---

## Styling — Design Tokens

**Never use hardcoded hex values in components.** Use semantic token classes only.

```tsx
// ✅ correct
<div className="bg-surface text-text border-border" />

// ❌ wrong — hardcoded colours, breaks theming
<div style={{ background: '#1a1827', color: '#f0eef8' }} />
```

**Never use Tailwind's `dark:` variant.** Theme switching is handled by toggling `.dark` on `<html>`
at runtime. The `dark:` variant requires a build-time class and duplicates every colour utility —
our `@theme inline` approach already handles it via CSS vars.

```tsx
// ✅ correct — CSS var flips automatically when .dark is on <html>
<div className="bg-surface" />

// ❌ wrong — bypasses our token system
<div className="bg-white dark:bg-[#1a1827]" />
```

**Never use raw Tailwind type utilities (`text-xl`, `font-bold`) in feature JSX.** Typography is
encapsulated in `<Heading>`, `<Text>`, `<Eyebrow>` and form `<FieldLabel>` components from
`packages/web-ui`. Raw utilities are allowed only inside those components.

---

## Internationalisation

**Never hardcode user-visible strings.** Every string goes through `react-i18next` from day one —
even during scaffolding. Add keys to the owning namespace in `packages/i18n/locales/en/` and `fr/`,
and use `useTranslation`.

```tsx
// ✅ correct
const { t } = useTranslation();
return <h1>{t('home.title')}</h1>;

// ❌ wrong
return <h1>Decksmith</h1>;
```

---

## QueryClient

**Create `QueryClient` once at module level in `__root.tsx`, not inside a component.** Creating it
inside a component means a new instance on every render — cache is lost, requests re-fire.

```tsx
// ✅ correct — module level, lives for the entire app lifetime
const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000 } } });

function Root() {
  return <QueryClientProvider client={queryClient}>...</QueryClientProvider>;
}

// ❌ wrong — new instance on every render
function Root() {
  const queryClient = new QueryClient();
  return <QueryClientProvider client={queryClient}>...</QueryClientProvider>;
}
```

---

## Import Order (within a file)

Suggested order to keep files scannable:

1. Framework imports (`react`, `@tanstack/react-router`, etc.)
2. Internal packages (`@decksmith/web-ui`, `@decksmith/tokens`, etc.)
3. Local modules (`../components/...`, `./utils/...`)
4. Styles (`../styles/globals.css`)
5. Side-effect-only imports (`../i18n`)

---

## Codegen prerequisites (bootstrap order)

`pnpm typecheck` requires two codegen steps to have run at least once beforehand. These are
analogous to Prisma's `db:generate` — TypeScript cannot check types it hasn't seen yet.

| Step | Command                                          | What it generates      |
| ---- | ------------------------------------------------ | ---------------------- |
| 1    | `pnpm --filter @decksmith/db db:generate`        | Prisma client types    |
| 2    | `pnpm --filter @decksmith/web dev` (then Ctrl-C) | `src/routeTree.gen.ts` |

After a fresh `pnpm install` on a clean clone, run both before running `pnpm typecheck`.

**Do not manually augment `@tanstack/react-router` with the router type.** TanStack Start's Vite
plugin generates the registration automatically in `routeTree.gen.ts` (under
`declare module '@tanstack/react-start'`). Adding a manual `declare module '@tanstack/react-router'`
in `router.tsx` duplicates this and can drift out of sync.

---

## Tailwind v4 + Vite — new files not scanned after Storybook start

**`@source` does not hot-watch new files added after the initial scan.** In dev mode,
`@tailwindcss/vite` builds a scanner once from `@source` paths at startup. Files written after that
point are not in `scanner.files`, so touching them does NOT trigger a CSS rebuild — the classes they
contain never appear.

**Symptom:** classes unique to a newly created component (`size-7`, `cursor-text`,
`group/input-group`) are absent from the generated CSS, while classes from older files in the same
directory ARE present.

**Fix:** save any change to the CSS entry point (`preview.css`) — this makes `requiresBuild()`
return `true`, forces a full compiler + scanner rebuild, and picks up all new files.

```css
/* preview.css — add or remove a comment to force a full Tailwind rebuild */
@source '../../../packages/web-ui/src/**/*.{ts,tsx}';
```

Use the explicit glob form (`**/*.{ts,tsx}`) rather than a bare directory path — it makes the intent
clear and avoids ambiguity about which file types are scanned.

---

## Tailwind v4 — `has-[...]` built-in variant generates no CSS

**`has-[...]` (built-in variant) produces no CSS rules in our Vite + Storybook setup.** The
arbitrary variant form `[&:has(...)]` DOES work and must be used instead.

```tsx
// ❌ generates no CSS — built-in has-[...] variant
'has-[[data-slot=foo]:focus-visible]:ring-2';
'has-disabled:opacity-50';
'has-[>textarea]:h-auto';

// ✅ generates CSS — arbitrary [&:has(...)] variant
'[&:has([data-slot=foo]:focus-visible)]:ring-2';
'[&:has(:disabled)]:opacity-50';
'[&:has(>textarea)]:h-auto';
```

Note: the `[&>[data-slot]:not(:has(~[data-slot]))]` form used in Button DOES work — nested brackets
inside arbitrary variants are fine. Only the top-level `has-[...]` built-in shorthand is broken.

---

## SVG sizing inside Button children

**SVGs passed as `children` to `Button` are not sized automatically.** `Button` applies
`ICON_INLINE[size]` only to the `startIcon` and `endIcon` wrapper spans — not to plain children.

If you build a component that passes icons as `children` to `Button` (e.g. `InputGroupButton`), add
per-size SVG sizing in your own CVA using the **descendant combinator** (`_`):

```tsx
// ✅ correct — descendant combinator reaches svg inside Button's inner <span>
cva(['...'], {
  variants: {
    size: {
      sm: '[&_svg:not([class*="size-"])]:size-3.5',
      xs: '[&_svg:not([class*="size-"])]:size-3',
    },
  },
})

// ❌ wrong — direct child combinator doesn't reach svg (it's inside Button's <span>)
cva(['[&>svg:not([class*="size-"])]:size-4'], { ... })
```

The `:not([class*="size-"])` guard is the escape hatch — passing `<Icon className="size-7" />` is
respected automatically.

---

## Storybook — axe-core dark mode timing

**`withThemeByClassName` applies `.dark` via `useEffect` — axe-core scans before it fires.** The
a11y addon runs synchronously after the initial render, before React effects have committed. Result:
axe-core sees `:root` (light mode) CSS var values even when dark mode is selected.

Fix: add a `withSyncTheme` decorator that applies the class during the render phase, before axe-core
runs. Place it first in the `decorators` array (outermost wrapper).

```tsx
// apps/storybook/.storybook/preview.tsx
const withSyncTheme: Decorator = (Story, context) => {
  const isDark = (context.globals['theme'] || 'dark') === 'dark';
  document.documentElement.classList.toggle('dark', isDark);
  return <Story />;
};

decorators: [withSyncTheme, withThemeByClassName({ ... })]
```

The themes addon initializes its global to an empty string, meaning "use the default theme". Use
`||`, matching the addon, rather than `??`: an empty string is not nullish. Otherwise the sync
decorator applies light mode while the addon effect applies dark mode. Updating Controls reruns the
sync decorator without rerunning the unchanged addon effect, switching the preview to light.

Keep the `#storybook-root { background-color: literal }` rules in `preview.css` — axe-core reads the
`background-color` property by traversing ancestors, and literal values bypass the CSS var chain.

---

## Tailwind v4 — new utility class not generated until a rebuild

**A Tailwind utility used for the first time in a modified file may not appear in the generated CSS
until a full rebuild is forced.** This is distinct from the new-file bug (above) — the file is
known, but the new class isn't picked up by the incremental scanner.

**Symptom:** `getComputedStyle(el).color` returns the inherited text color instead of the expected
accent color. Inspecting `sheet.cssRules` shows no rule for the class (e.g. `.text-accent`).

**Fix:** Use an inline `style` prop for colors that come from CSS vars — this bypasses the Tailwind
scanner entirely and is always correct:

```tsx
// ✅ inline style — always resolves the CSS var correctly
<svg style={{ color: 'var(--accent)' }} />

// ❌ Tailwind class — may not be generated if this is the first use in the codebase
<svg className="text-accent" />
```

For colors driven by design tokens in lab/story files, inline styles are more reliable than Tailwind
classes. Tailwind classes are better for production components where the scanner is guaranteed to
have run.

If you need the Tailwind class to exist for other reasons, force a full rebuild by touching the CSS
entry point (`preview.css` in Storybook, `globals.css` in apps/web).

---

## SVG filters — CSS custom property naming in Tailwind v4

**Use `--accent`, not `--color-accent`, in SVG filter inline styles.**

Tailwind v4 strips the namespace prefix when generating CSS custom properties on `:root`. A
`@theme { --color-accent: #e8b84b; }` declaration generates `--accent` (not `--color-accent`) as the
actual DOM variable. The Tailwind utility class `.text-accent` references `var(--accent)`.

If you write `style={{ floodColor: 'var(--color-accent)' }}` on an SVG `<feFlood>`, the variable
resolves to an empty string → falls back to `black` → invisible glow on a dark background.

```tsx
// ✅ correct — matches the variable Tailwind actually generates
<feFlood style={{ floodColor: 'var(--accent)' }} />

// ❌ wrong — --color-accent is empty in the DOM
<feFlood style={{ floodColor: 'var(--color-accent)' }} />
```

To find the correct variable name for any token: open DevTools →
`getComputedStyle(document.documentElement).getPropertyValue('--color-brand')` will be empty, but
`getPropertyValue('--brand')` returns the value.

Also applies to any SVG element attribute driven by a CSS var: `stroke`, `fill` via `style`,
`flood-color`, `lighting-color`, etc.

---

## Architecture boundary (ADR-0016)

**No backend code in `apps/web` — ever.** Route loaders must only call `apps/api` via HTTP
(`fetch`). Never import from `packages/db`, `packages/domain`, or `apps/api` directly.

```tsx
// ✅ correct
export const Route = createFileRoute('/dashboard/')({
  loader: () => fetch('/api/v1/users/me').then((r) => r.json()),
});

// ❌ wrong — imports backend package directly
import { getUser } from '@decksmith/domain';
```

---

## axe-core — `text-text-faint` fails contrast when rendered as a DOM element

**`text-text-faint` (2.5:1) is decorative-only and must never appear on visible DOM text nodes.**
axe-core's `color-contrast` rule ignores CSS `::placeholder` pseudo-elements (e.g.
`<input placeholder="…">`) but flags real DOM elements. Base UI components that render text as a
`<span>` (e.g. `SelectValue` placeholder, `FieldSeparator` label) must use `text-text-muted` (≥5:1)
minimum.

```tsx
// ✅ correct — text-text-muted passes WCAG AA on both bg-surface and bg-bg
<SelectPrimitive.Value className="data-[placeholder]:text-text-muted" />

// ❌ wrong — text-text-faint on a real <span> → axe color-contrast violation
<SelectPrimitive.Value className="data-[placeholder]:text-text-faint" />
```

The exemption only covers: `input::placeholder`, `textarea::placeholder`, and other CSS
pseudo-elements. Any visible text content rendered as a real DOM node must pass WCAG AA.

**This also applies to Storybook story JSX.** Story render functions are scanned by `axe-playwright`
in CI — any `text-text-faint` in a `<p>`, `<span>`, or similar inside a story will fail the
`color-contrast` rule. Use `text-text-muted` for explanatory/secondary text in stories.

```tsx
// ✅ correct — secondary text in a story
<p className="font-mono text-xs text-text-muted">Drag left/right to scrub</p>

// ❌ wrong — fails axe CI even in story-only JSX
<p className="font-mono text-xs text-text-faint">Drag left/right to scrub</p>
```

---

## Tailwind v4 — no `--size-*` namespace; dimensions go in a cva map

**`--size-*` is not a Tailwind v4 theme namespace.** Only `--spacing-*` (a `--spacing: 0.25rem`
multiplier) feeds `h-*`, `w-*`, and `size-*`. Defining `--size-control-md: 2.25rem` in `@theme`
generates **no classes** — neither `h-control-md` nor `size-control-md`.

Furthermore, placing dimensions under `--spacing-control-*` would cause semantic leakage:
`p-control-md`, `gap-icon-sm` would become valid classes.

**The correct fix:** express control heights and icon sizes in a **shared cva map** built on
Tailwind's spacing scale (same approach as shadcn/ui):

```ts
// packages/web-ui/src/lib/sizing/control-height.ts
export const CONTROL_HEIGHT = { xs: 'h-6', sm: 'h-8', md: 'h-9', lg: 'h-11' } as const;
```

The literal values (`'h-6'`) are visible to the Tailwind scanner in the constant's file. cva
variants reference the map via template literal: `` xs: `${CONTROL_HEIGHT.xs} px-2 text-xs` ``

Never invent a custom `--size-*` namespace — it does not exist in Tailwind v4.

---

## Tailwind v4 — `translate-y-*` uses CSS `translate`, not `transform`

**In Tailwind v4, `translate-y-*` utilities set the CSS `translate` individual property, NOT
`transform`.** Using `transition-property: transform` will NOT animate a `translate-y-*` change —
the lift snaps instantly with no transition.

```tsx
// ✅ correct — matches the CSS property Tailwind v4 actually generates
'transition-[translate,box-shadow,border-color] duration-normal ease-out';

// ❌ wrong — transform ≠ translate in Tailwind v4; lift will snap with no animation
'transition-[transform,box-shadow,border-color] duration-normal ease-out';
```

Tailwind v4 generates: `translate: var(--tw-translate-x) var(--tw-translate-y)` for `translate-y-*`
utilities. The `transform` CSS shorthand is a separate property — `transition-property: transform`
does not pick up `translate` changes.

Note: the Tailwind built-in `transition` utility already includes `translate` in its property list
alongside `transform` — so `transition duration-normal ease-out` also works correctly.

---

## Tailwind v4 — utility layer order, not `cn()` order, decides conflicts

**When two `size-*` utilities apply to the same element, `cn()` merge order does NOT decide which
wins — Tailwind's layer order does.** In `@layer utilities`, classes are ordered by first appearance
in the scanned source. Two conflicting `size-4` / `size-5` utilities have identical specificity and
are in the same layer, so the one that appears _later in the generated CSS_ wins — unpredictably.

**Practical consequence for icon sizing:** never put a default icon size in a base class and try to
override it per size-variant. Both classes will be present, but only one will win, and not
necessarily the per-variant one.

```tsx
// ❌ wrong — base class conflicts with variant class; result is unpredictable
cva(
  ['[&_svg:not([class*="size-"])]:size-4'], // base: size-4
  {
    variants: {
      size: {
        lg: '[&_svg:not([class*="size-"])]:size-6', // variant: size-6 — may or may not win
      },
    },
  }
);

// ✅ correct — no default in base; each size variant is the sole authority
cva(
  ['[&_svg]:pointer-events-none'], // base: only non-size classes
  {
    variants: {
      size: {
        sm: `${CONTROL_HEIGHT.sm} ${ICON_INLINE.sm}`, // sole icon size for sm
        lg: `${CONTROL_HEIGHT.lg} ${ICON_INLINE.lg}`, // sole icon size for lg
      },
    },
  }
);
```

This is why `toggleBaseClasses` no longer contains a default `size-4` — it was removed to make
`ICON_INLINE` per-size-variant reliable.

**Escape hatch still works correctly** because `:not([class*="size-"])` removes the component's
selector from the equation entirely when the caller adds an explicit `className="size-X"`.

---

## Base UI NumberField — `id` must go on the Root, not on the Input

Base UI's `NumberField` maintains a shared ID in context (via `useLabelableId` in the Root). The
Decrement and Increment stepper buttons read this context ID and render
`aria-controls="<context-id>"` to reference the input they control.

**The problem:** if you pass `id` to `<NumberFieldInput>`, it overrides the context ID on the
`<input>` element via prop merging — but the stepper buttons still use the original context ID. The
result is `aria-controls` pointing to an element that no longer has that ID → axe rule
`aria-valid-attr-value` fails (Critical).

**Symptom:** Storybook axe CI fails with "1 accessibility violation" on every NumberField story (1
violation = 2 nodes: Decrement + Increment both have an invalid `aria-controls` value like
`aria-controls="base-ui-_r_c_"`).

```tsx
// ❌ wrong — id on Input overrides context id on the <input> but not on stepper buttons
<NumberField>
  <NumberFieldGroup>
    <NumberFieldDecrement />          {/* aria-controls="base-ui-_r_c_" — broken! */}
    <NumberFieldInput id="qty" />     {/* id="qty" — but buttons point to something else */}
    <NumberFieldIncrement />          {/* aria-controls="base-ui-_r_c_" — broken! */}
  </NumberFieldGroup>
</NumberField>

// ✅ correct — id on Root flows through context to all children consistently
<FieldLabel id="qty-label" htmlFor="qty">Quantity</FieldLabel>
<NumberField id="qty">
  <NumberFieldGroup>
    <NumberFieldDecrement />                          {/* aria-controls="qty" ✓ */}
    <NumberFieldInput aria-labelledby="qty-label" /> {/* id="qty" from context ✓ */}
    <NumberFieldIncrement />                          {/* aria-controls="qty" ✓ */}
  </NumberFieldGroup>
</NumberField>

// ✅ also correct — standalone (no FieldLabel), aria-label on Input is fine
<NumberField>
  <NumberFieldInput aria-label="Quantity" />
</NumberField>
```

`htmlFor` on `FieldLabel` still needs to match the Root `id` for click-to-focus. The explicit
`aria-labelledby` on `NumberFieldInput` satisfies screen readers regardless of `htmlFor`.

See ADR-0021 for the full icon sizing convention.

---

## TanStack Router — `Route.useSearch()` inside a component causes `no-use-before-define`

**`Route` is declared after the component** (per convention), so calling `Route.useSearch()` inside
the component is a textual forward reference — the linter flags it even though function declarations
are hoisted and it works at runtime.

**Fix:** use `useSearch({ from })` from `@tanstack/react-router` instead of `Route.useSearch()`. The
`from` option narrows the type to the route's validated search schema — same type safety, no forward
reference.

```tsx
// ❌ triggers no-use-before-define — Route is declared below this component
function LoginPage() {
  const { redirectTo } = Route.useSearch();
}
export const Route = createFileRoute('/_auth/login')({ ... });

// ✅ no forward reference — from narrows the type correctly
import { useSearch } from '@tanstack/react-router';

function LoginPage() {
  const { redirectTo } = useSearch({ from: '/_auth/login' });
}
export const Route = createFileRoute('/_auth/login')({ ... });
```

Same fix applies to `Route.useLoaderData()` → `useLoaderData({ from })`, and
`Route.useRouteContext()` → `useRouteContext({ from })`.

---

## `'use client'` is a no-op in TanStack Start / Vite

**Symptom:** Components in `packages/web-ui` accumulate `'use client';` directives at the top of the
file.

**Why it happens:** The directive is a React Server Components convention (Next.js). It has no
effect in Vite-based projects, including TanStack Start. Editors and snippet libraries may auto-add
it, and it slips in undetected because the build doesn't warn.

**Fix:** Never add `'use client'` to files in `packages/web-ui`. If you find one, delete the line
and the blank line below it. The `@decksmith/web-ui` package has no RSC boundary — all components
run in the client bundle by definition.

---

## TanStack Form v1 + Zod Standard Schema — errors are objects, not strings

**`field.state.meta.errors` contains Zod issue objects, not plain strings.** When using the Standard
Schema integration (`validators={{ onChange: ZodSchema }}`), TanStack Form v1 passes raw Zod v4
issue objects into the errors array. Each object has shape
`{ origin, code, format, pattern, path, message }`. Rendering them directly crashes React with
"Objects are not valid as a React child".

**Fix:** always extract `.message` before rendering. Use a `toMessage` helper that is also safe for
plain strings (fallback for future integrations):

```ts
function toMessage(e: unknown): string {
  if (typeof e === 'string') return e;
  if (
    e != null &&
    typeof e === 'object' &&
    'message' in e &&
    typeof (e as { message: unknown }).message === 'string'
  ) {
    return (e as { message: string }).message;
  }
  return String(e);
}
```

Only `message` is needed for display. The other fields (`code`, `path`, `format`…) are Zod internals
— custom messages belong in the schema definition (`.min(8, 'At least 8 characters')`), not in the
component.

---

## Tailwind v4 — tokens consumed by separately imported component CSS can be pruned

Tailwind emits ordinary `@theme` variables only when its compilation detects a use. A component
stylesheet imported from TSX is compiled separately from the main stylesheet, so its `var(...)`
references may not retain the corresponding token in the main output.

**Caught:** Spinner's five glyphs were all hidden and `getAnimations()` returned no animations:
`--duration-loading-mana-frame` was absent, invalidating the animation shorthand.

**Fix:** Put tokens required by separately imported CSS in a targeted `@theme static` block in
`packages/tokens`. Keep component animation CSS colocated with the component. Do not copy token
values into component styles or rely on an unrelated utility class to retain them. Verify the
computed token and actual animation in a browser test.

## Tailwind v4 — `@source` path is relative to the CSS file, not the project root

**`@source` paths are resolved relative to the CSS file that contains the directive**, not the
project root or `vite.config.ts`. Count levels carefully.

From `apps/web/src/styles/globals.css` (4 levels deep from monorepo root), reaching
`packages/web-ui/src/` requires **four** `../`:

```css
/* ✅ correct — 4 levels up from apps/web/src/styles/ to monorepo root */
@source '../../../../packages/web-ui/src/**/*.{ts,tsx}';

/* ❌ wrong — only 3 levels up, resolves to apps/packages/… (does not exist) */
@source '../../../packages/web-ui/src/**/*.{ts,tsx}';
```

**Symptom of wrong path:** component structure renders (CSS vars from `tokens.css` work because they
are in a separate `@import`), but `Input`, `Button`, and other components from `web-ui` have no
visible styling — their Tailwind classes are never generated.

`apps/storybook/.storybook/preview.css` is **three** levels deep, so its path is
`../../../packages/web-ui/src/**/*.{ts,tsx}`. Do not copy the four-level web-app prefix into
Storybook: the extra `../` points outside the repository and silently drops component styles.

---

## SSR — `useState` initializer reading `localStorage` causes hydration mismatch

Never read `localStorage` (or any browser-only API) synchronously in a `useState` initializer. The
server renders without that value → client hydrates with a different value → React hydration
mismatch.

```tsx
// ❌ wrong — server sees null, client sees 'dark' → mismatch
const [stored] = useLocalStorage<Theme>('decksmith-theme', null);

// ✅ correct — pass the value from the SSR loader via a prop
const [theme] = useState<Theme>(initialTheme ?? DEFAULT_THEME);
```

**Pattern:** store the preference in a cookie → root loader reads it server-side (`getCookie`) and
client-side (`document.cookie` parse) → passes it as a prop → `useState` initializer is identical on
both sides → no mismatch.

This is the same pattern as language persistence (`LANGUAGE_COOKIE` / `$getServerLanguage`). Any
user preference that affects SSR output should follow this model.

---

## Cookie parsing — `getCookie` vs `parseFromCookieString`

`getCookie(key)` from `@tanstack/react-start/server` returns the cookie **value** directly
(`'dark'`). `parseThemeFromCookieString` / `parseLangFromCookieString` expect a **full cookie
string** (`'decksmith-theme=dark; lang=en'`). Passing a raw value to a parser returns the default
silently.

```ts
// ❌ wrong — getCookie returns 'dark', not 'decksmith-theme=dark; ...'
parseThemeFromCookieString(getCookie(THEME_COOKIE) ?? ''); // → DEFAULT_THEME always

// ✅ correct — validate the raw value directly
const stored = getCookie(THEME_COOKIE);
return VALID_THEMES.includes(stored) ? stored : DEFAULT_THEME;

// ✅ correct — pass document.cookie (the full string) on the client
parseThemeFromCookieString(document.cookie);
```

## Turbo strict env — `VITE_*` build vars must be declared in `turbo.json`

Turborepo (v2, strict env mode by default) only passes environment variables to a task if they are
declared in `turbo.json`. When the build runs through `turbo` (as the Docker image does:
`pnpm turbo build --filter=...@decksmith/web`), an undeclared `VITE_API_URL` never reaches Vite, so
`import.meta.env.VITE_API_URL` is baked as `undefined` and the client falls back — e.g. to
`http://localhost:3000`, which then fails in production (`ERR_CONNECTION_REFUSED`).

Symptom is invisible in a local `vite build` (that bypasses turbo) and in an SSR-only smoke test
(the home route makes no API call) — it only surfaces when the browser bundle issues an API request.

```jsonc
// turbo.json — declare the var on the build task so turbo forwards it AND keys the cache on it
"build": {
  "dependsOn": ["^build"],
  "outputs": ["dist/**", "build/**", "storybook-static/**", ".vitepress/dist/**"],
  "env": ["VITE_API_URL"]
}
```

Verify the baked value in the client bundle: `import.meta.env` should contain `VITE_API_URL:""`
(empty → same-origin relative `/api`), not `VITE_API_URL:void 0`.

## Effects — the last tool, not the first (#143 §3)

A React effect is the last rung of a ladder, reached only to synchronise with something outside
React. The incident that gave us the rule: Codex solved with a `useEffect` something a few lines of
CSS already did — plausible code, green checks, the wrong tool. Nothing failed; the effect was
simply the wrong altitude.

Before `useEffect`, walk the ladder (full version in [coding-rules.md](../../agents/coding-rules.md)
§ Effects) and stop at the first rung that works:

1. **HTML / CSS** — hover, focus, open/close, sticky, media and container queries, `:has()`,
   transitions. No JS.
2. **A value derived during render** — compute from props/state (or `useMemo`); never mirror a prop
   into state and sync it with an effect.
3. **An event handler** — if it happens _because the user did something_, do it where the cause is.
4. **An effect, last** — only to sync with the DOM, a cookie, `localStorage`, a subscription or a
   timer. Prefer `useSyncExternalStore` for a subscription (see `use-media-query`, the
   counter-example: it reads an external store without an effect).

When an effect is genuine it lives in a **named `use-*` hook** with a colocated test, never inline
in a component. `pnpm effects:ratchet` enforces both: every effect call sits in a `use-*` file, and
the total is frozen at a budget that may only move by a deliberate PR (which raises the number and
explains, in **Learned**, which rungs above did not work).

> Why a script and not a lint rule: `no-restricted-imports` on `useEffect` also flags
> `import * as React` (the namespace could expose it), which web-ui uses pervasively for
> `forwardRef`. Matching the call site in `scripts/ratchet-effects.mjs` is precise and also catches
> `React.useEffect(...)`.

## Field context and floating layers (card browser consolidation, #163)

FieldLabel, FieldDescription and an in-field FieldError participate in Base UI's Field context. Use
them inside Field for one logical field; use Text for group-level help outside a Field. After #166
changed the shared implementation, three orphaned help texts crashed the filter sheet. The
filter/property stories exercise those compositions; do not restore standalone FieldDescription.

A portal leaves the enclosing DOM stacking context, but retains React context. A generic menu or
popover opened inside Dialog/Drawer must share its modal layer so the backdrop cannot intercept
choices. The private ModalLayerContext expresses that scope; do not raise all menus globally.
InsideDialog/InsideDrawer stories use actual pointer hit testing as well as keyboard dismissal and
focus return. An element being in the accessibility tree does not prove it can be clicked.

## Storybook MDX tables and static assets (#163)

The current Storybook MDX pipeline does not parse GitHub-style pipe tables. Use an HTML table for
structured documentation and inspect the rendered page, including its API table and long content. A
passing MDX build alone did not catch three tables rendered as raw text in the handoff guides.

Storybook owns copying staticDirs into its build output. Leave Vite's build.copyPublicDir disabled
in the Storybook config; having both copy the same public tree races directory creation. Preserve
the public directory in dev and verify the built card/set assets, not only the JavaScript bundle.

## Focused story expectations and cold lint (#163)

Use intentional example labels and independent expected accessible names in direct component
stories. Avoid deriving expected text from the same API projection as the rendering. The first Linux
CI run caught four story expressions whose metadata types were lost without prebuilt package
outputs, while the warm local lint passed. Storybook's own TypeScript project checks app stories
that the web app's project excludes. Keep that typecheck and a lint run without prebuilt outputs
when validating such changes; a warm local workspace alone is not equivalent to a fresh CI job.

## Storybook typecheck crosses Turbo package inputs (#163)

Storybook's TypeScript project includes `apps/web/src/**/*.stories.tsx`, outside its own package.
Turbo's default package-scoped cache key therefore did not change when a web story changed. Local
`pnpm verify` replayed a prior successful typecheck while cold CI correctly rejected Playwright-only
`exact` options passed to Testing Library's `getByRole`. String names already match exactly there;
use only the options of the API actually imported.

The root `@decksmith/storybook#typecheck` task now runs without cache. Keep that exception until its
cache inputs cover the full cross-package TypeScript graph; a warm cached result does not prove a
new story typechecks. The browser test runner executes valid JavaScript even when a story has a
TypeScript error, so passing interaction tests cannot replace this check.

## Re-renders — one filter click rendered the whole page twice (2026-12-31)

On `/cards`, picking an edition rendered about 1,300 components for one chip. The rules are in
`agents/coding-rules.md` § Re-renders; this entry keeps the traps and the way to see them.

- **A search-param change is a navigation.** It re-runs every parent `beforeLoad` and loader, and
  each returns a new object. Without `defaultStructuralSharing: true` on the router, `useLoaderData`
  and `useRouteContext` then return a new reference with the same content, and the layout re-renders
  its whole subtree. The option is set in `apps/web/src/router.tsx`.
- **A `useQuery` with `keepPreviousData` renders its consumer twice per change**: once when the key
  changes (previous data, `isPlaceholderData`), once when the data arrives. Everything that is not
  memoised below that consumer renders twice too.
- **`const { data = [] } = useQuery(…)` is a new array on every render** until the data is there.
  Use a module-level empty constant.
- **A list component re-processes all its items when its `items` array is new.** Base UI's
  `Combobox` did it for 1,000 editions on each pick, because the options were mapped in the render.
- **An object or a function built in a `map` defeats the `memo` of every row.**
  `position={{ index, style }}` is a new object per row per render. Pass flat primitives (`index`,
  `start`) and let the row build its own style. In a list whose items read their own state from a
  store (Base UI's `Combobox.Item` reads selected and highlighted itself), a memoised row then
  renders only when it is the one that changed: a pick went from 21 rows rendered to none.
- **Building an `Intl` formatter costs about 25 times a `format` call.** `formatEur` built a
  `NumberFormat` per tile per render. Keep one formatter per locale in a module `Map`. The very
  first formatter of a page also loads its locale data, about 15 ms once, in whichever render asks
  first: it shows up as one slow commit in a profile and never again.
- **A render count does not say where the time goes.** Count first (it finds the waste), then read
  the self time per component (a fiber's `actualDuration` minus its children's). Opening the filter
  panel is 290 mounts and no wasted re-render; changing page is twenty new tiles. Mounting what the
  user asked to see is the work, not a waste.
- **The development build exaggerates, it does not invent.** The same click took 45 to 130 ms to
  show its chip in dev and 12 to 24 ms in a production build. The waste was real in both; only dev
  made it felt. Never close such a report with "it is the dev build".

- **`useMemo(() => derive(search), [search])` is stable only between two renders of the same URL.**
  Any other param (page, sort, query) rebuilds it, and every `memo` fed by it renders. Select the
  derived value from the router instead: `useSearch({ select: derive })`. Structural sharing gives
  back the previous object, and the previous sub-arrays, while their content is the same. Changing
  page then went from 146 component renders to 38.
- **The route component is the one place that must render on every change**, twice with
  `keepPreviousData`. What it renders directly decides the cost of everything: its sections are the
  first components to keep small, before any leaf.
- **A value that crosses a component renders it.** The filters went from the route through the
  search bar and the drawer's layout to the controls: about thirty components rendered for a value
  they only passed on. No `memo` and no compiler removes that path; the part that shows the value
  reading it itself does (`coding-rules.md` § Connected components). An edition pick went from 101
  renders to 72.
- **`keepPreviousData` is kept per observer, not per query.** A component that mounts during a load
  has no previous data to show. The drawer's "Show N cards" read the count only while open, and
  showed "Show 0 cards" when opened during a load. The reader now stays mounted above the drawer.

**What the compiler does not do.** The React Compiler ([ADR-0037](../../adr/0037-react-compiler.md))
writes the memoisation, but three shapes of code defeat it. Each was found by removing a
hand-written `memo` / `useMemo` / `useCallback` and counting.

- **An element inside a conditional is cached with the whole conditional.**
  `isPending ? <Skeleton /> : isError ? <ErrorState /> : <div inert={isPlaceholderData}><CardResults … /></div>`
  is one cache entry, keyed on every input of every branch. `CardResults` was rebuilt, and rendered,
  each time the page only dimmed it. It keeps a `memo` by hand.
- **A value is cached together with the call it is handed to.** `const listed = sets.map(toOption)`
  then `withSelectedOptions(listed, value)`: the compiler cannot know the function leaves `listed`
  alone, so both live in one entry keyed on `sets` and `value`, and the 1,000 options were rebuilt
  on every pick (72 renders became 85). The list keeps its own `useMemo`.
- **A hook is compiled only if the compiler finds a hook call in it**, and it counts `useX()` and
  `Pascal.useX()`, not `cardsRoute.useNavigate()`. `useCardFilterActions` was compiled only because
  it called `useCallback`; without it the hook was left as written, its two handlers were new on
  every render, and an edition pick rendered 184 components instead of 72. A hook that returns
  handlers keeps `useCallback`. `pnpm compiler:ratchet` does not see this case: it lists what the
  compiler refuses, not what it never considers (#360).

**What is left on `/cards`, and why it stays.** One edition picked in the Filters drawer renders 72
components (it was about 1,300 on 2026-12-31, 196 after the hand fixes, 120 with the compiler, 72
with the connected parts):

| What renders                                             | Count | Why                                                               |
| -------------------------------------------------------- | ----- | ----------------------------------------------------------------- |
| The edition picker and Base UI's combobox                | 16    | They show the pick.                                               |
| The router's own components (`Match…`, `CatchBoundary`)  | 16    | A search-param change is a navigation. Not ours to change.        |
| The count: Filters badge, live status, the footer button | 15    | They show the new count, some twice (the load starts, then ends). |
| The filter panel's dispatcher                            | 12    | See below.                                                        |
| The results                                              | 7     | The grid dims, then shows the new tiles.                          |
| The page and the count's reader                          | 4     | Twice each: the URL changed, then the data arrived.               |
| The chip row                                             | 2     | It shows the new chip.                                            |

The dispatcher is the one accepted waste. `CardFilterControl` is a short `switch` on the criterion;
it receives the whole filter state, so its ten instances all render for one change, and nine of them
only to find their own control has nothing new (the control below is skipped). Together they take
about 0.1 ms in the development build. Removing them needs either a typed value per criterion or a
map from criterion to fields that must stay in step with the `switch`: more code, and a stale
control the day the map is wrong. Stop when what is left is the work asked for, or costs less than
the code that would remove it, and write the cost down.

The other interactions, same build: a second edition 93, a keyword suggestion 109, a colour in the
panel 121 (mostly Base UI's toggle group rendering its items), a chip removed 54, the next page 32.

**How to count renders.** The React DevTools Profiler (record, click, read the flame graph) is
enough by hand. In a script, define `window.__REACT_DEVTOOLS_GLOBAL_HOOK__` before React loads
(Playwright's `addInitScript`) with an `onCommitFiberRoot` that walks the committed tree: a fiber
with the `PerformedWork` flag (`flags & 1`) and an `alternate` is a component that rendered in this
commit, and a fiber whose `child` is the same object as its alternate's was skipped with its whole
subtree. In a dev build each fiber also carries `actualDuration`, the time its subtree took.
`apps/e2e/src/render-counter.ts` is that script, ready to use in a journey
(`countRenders(page, act)`), and `apps/e2e/tests/render-budget.spec.ts` turns three counts of
`/cards` into ceilings that CI enforces.
