# Reference examples

Agents imitate the code around them. One exemplary file per kind of thing prevents more drift than
any list of rules (#143 §2). **Before you write a new file of a kind listed below, read its
reference first** — match its shape, not a random neighbour's.

When a reference stops being the best example, replace it here in the same PR that improves on it. A
reference is a claim ("this is how we do it"), so it is kept honest, not frozen.

The paths in link labels are repository-relative: read the local file when working in a checkout.
The links open source on GitHub because application/package files are not VitePress pages.

## Code references

| Kind                                      | Reference                                                                                                                                                                                                                                                       | What makes it the model                                                                                                                                                                                                               |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Domain function                           | [`packages/domain/src/get-color-identity-name/`](https://github.com/JeremieDrazic/decksmith/tree/main/packages/domain/src/get-color-identity-name) (+ test)                                                                                                     | Pure, a table instead of a chain of conditions, JSDoc that earns its place.                                                                                                                                                           |
| Zod schema / DTO                          | [`packages/schema/src/card/search/search.ts`](https://github.com/JeremieDrazic/decksmith/blob/main/packages/schema/src/card/search/search.ts) (+ test)                                                                                                          | The contract every layer reads: stable error codes from an enum (never a string literal), `z.coerce` for HTTP params, the generic `makeCsvSchema` / `makePaginatedSchema` builders, and each schema shipped with its inferred `type`. |
| Service                                   | `getCardWithPrints` in [`packages/services/src/card/card-service/`](https://github.com/JeremieDrazic/decksmith/tree/main/packages/services/src/card/card-service)                                                                                               | Plain value out, typed error, `@throws` documented. The _function_, not the file — the file is four services and a size-ratchet candidate.                                                                                            |
| API route                                 | [`apps/api/src/modules/card/card-routes.ts`](https://github.com/JeremieDrazic/decksmith/blob/main/apps/api/src/modules/card/card-routes.ts) + [`card-mapper.ts`](https://github.com/JeremieDrazic/decksmith/blob/main/apps/api/src/modules/card/card-mapper.ts) | Pure HTTP glue: Zod validation, one service call, a mapping to the DTO. No business logic.                                                                                                                                            |
| api-client module                         | [`packages/api-client/src/modules/cards/cards.ts`](https://github.com/JeremieDrazic/decksmith/blob/main/packages/api-client/src/modules/cards/cards.ts) (+ test)                                                                                                | Short, typed, documented.                                                                                                                                                                                                             |
| Query hook                                | [`packages/query/src/hooks/use-card-search/`](https://github.com/JeremieDrazic/decksmith/tree/main/packages/query/src/hooks/use-card-search) (+ test)                                                                                                           | Explicit cache-key factory, typed error code.                                                                                                                                                                                         |
| Hook syncing with something outside React | [`packages/web-ui/src/hooks/use-media-query/`](https://github.com/JeremieDrazic/decksmith/tree/main/packages/web-ui/src/hooks/use-media-query) (+ test)                                                                                                         | `useSyncExternalStore`, **not** `useEffect` — the counter-example to the effects incident (#143 §3, [coding-rules.md](./coding-rules.md) § Effects).                                                                                  |
| Shared write hook of a feature            | [`apps/web/src/components/cards/connected/use-card-filter-actions/`](https://github.com/JeremieDrazic/decksmith/tree/main/apps/web/src/components/cards/connected/use-card-filter-actions)                                                                      | Each handler derives the next URL from the previous one inside `navigate`, and takes a patch. `useCallback` by hand, and why ([coding-rules.md](./coding-rules.md) § Re-renders, rule 3).                                             |
| Render budget (journey)                   | [`apps/e2e/tests/render-budget.spec.ts`](https://github.com/JeremieDrazic/decksmith/blob/main/apps/e2e/tests/render-budget.spec.ts) + [`render-counter.ts`](https://github.com/JeremieDrazic/decksmith/blob/main/apps/e2e/src/render-counter.ts)                | Counts end on the visible result; a ceiling is the measure plus a small margin; a failure lists what rendered.                                                                                                                        |
| Screen                                    | _None yet._ `/cards`, once reviewed and accepted, becomes it.                                                                                                                                                                                                   | Auth pages are special cases. (`AppShell` is the frame, not a screen.)                                                                                                                                                                |

## Component references

A component reference is only a model if its **stories** are: `Playground` first, one story per
state, and a `play` function for every interaction — pointer **and** keyboard — asserting the
accessible result. The full standard lives in [testing.md](./testing.md) § The story standard.

These eight are the kinds every component falls into, and all eight now meet the standard (a **✓**
marks it), delivered across #143 §5: PR 5b the five simple-interaction kinds, PR 5c the overlay /
field / responsive ones. A ninth kind, the connected component, came with the `/cards` re-render
work (2027-01-01, [coding-rules.md](./coding-rules.md) § Connected components).

| Kind                             | Reference                                                                                                                                                                 | Story focus                                                                                                   |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Display, with a variant API      | **✓** [`Tag`](https://github.com/JeremieDrazic/decksmith/blob/main/packages/web-ui/src/ui/Tag/Tag.stories.tsx)                                                            | Dismiss by click and by keyboard calls `onDismiss`; the dismiss button has its label.                         |
| Action                           | **✓** [`Button`](https://github.com/JeremieDrazic/decksmith/blob/main/packages/web-ui/src/ui/Button/Button.stories.tsx)                                                   | Click and `Enter`/`Space` call the handler; disabled and loading do not.                                      |
| Selection / toggle               | **✓** [`Switch`](https://github.com/JeremieDrazic/decksmith/blob/main/packages/web-ui/src/ui/Switch/Switch.stories.tsx)                                                   | Click and `Space` toggle; `aria-checked` follows; disabled does not.                                          |
| Form field                       | **✓** [`NumberField`](https://github.com/JeremieDrazic/decksmith/blob/main/packages/web-ui/src/ui/NumberField/NumberField.stories.tsx) (`Field`)                          | Label associated; keyboard steps the value; bounds respected; error via `aria-describedby`.                   |
| Overlay                          | **✓** [`Dialog`](https://github.com/JeremieDrazic/decksmith/blob/main/packages/web-ui/src/ui/Dialog/Dialog.stories.tsx)                                                   | Focus moves in, `Escape` closes, focus returns to the trigger, background inert.                              |
| Responsive composite             | **✓** [`ResponsiveMenu`](https://github.com/JeremieDrazic/decksmith/blob/main/packages/web-ui/src/ui/ResponsiveMenu/ResponsiveMenu.stories.tsx)                           | Keyboard navigation, `Escape`, focus return; the bottom sheet at phone width.                                 |
| MTG domain component             | **✓** [`ColorIdentity`](https://github.com/JeremieDrazic/decksmith/blob/main/packages/web-ui/src/mtg/ColorIdentity/ColorIdentity.stories.tsx)                             | Accessible name of the identity (not colours alone); every identity size.                                     |
| App component (`apps/web`)       | **✓** [`ThemeControl`](https://github.com/JeremieDrazic/decksmith/blob/main/apps/web/src/components/ThemeControl.stories.tsx)                                             | Choosing a theme updates the `.dark` class and the control's state.                                           |
| Connected component (`apps/web`) | **✓** [`ConnectedActiveFilterChips`](https://github.com/JeremieDrazic/decksmith/blob/main/apps/web/src/components/cards/connected/ConnectedActiveFilterChips.stories.tsx) | On the route decorator (`withCardsRoute`): the selection comes from the URL; a click and a key write the URL. |

Two things to know when copying these:

- **`Field` wires error association for you.** Built on Base UI's `Field` primitive, it associates
  the `FieldLabel` with the control and points the control's `aria-describedby` at the
  `FieldDescription` and `FieldError` automatically — no `htmlFor` / `aria-describedby` at the call
  site. Validation stays with the form library: pass `invalid` to `Field` for error styling and set
  `aria-invalid` on the control yourself (Base UI runs no validation, so it survives). The caller
  only wires it manually for a **native** control (a bare `<input>`), which does not join Base UI's
  field context — see `Field`'s `HorizontalWithContent` story. `Field`'s `WithError` and
  `NumberField`'s `Behavior` stories prove the automatic path.
- **Test a responsive component at both widths with the viewport parameter.** A story that sets
  `parameters: { viewport: { defaultViewport: 'mobile1' } }` makes Vitest resize the test browser
  (Storybook's addon does this through a dynamic import, a no-op in the Storybook UI — so never
  import anything from Vitest in a story). `ResponsiveMenu`'s `Keyboard` story covers the desktop
  menu; its `Mobile` story drives the phone-width bottom sheet.
