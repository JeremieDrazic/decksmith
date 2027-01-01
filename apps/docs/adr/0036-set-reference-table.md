# ADR-0036: Set Reference Table — Editions, Symbols and Grouping

**Last Updated:** 2027-01-01  
**Status:** Active  
**Context:** Decksmith

---

## Context

The `/cards` edition filter lists the sets cards were printed in. Today that list has no source of
its own. `listCardSets` (`packages/services/src/card/card-service/card-filter-vocab.ts`) builds it
with a `groupBy` over every `CardPrint`, reading `setCode`, `setName` and `releasedAt` that the sync
copies onto **each print**. Three needs, raised in #203 and by Jérémie on 2026-12-29, cannot be met
that way:

1. **The set symbol.** The reviewed prototype shows each edition's symbol in the picker and in the
   active-filter chip. Scryfall exposes it only at the set level (`/sets` → `icon_svg_uri`), never
   on a card, so the card dump the worker syncs does not carry it.
2. **Grouping sub-editions.** A main set comes with satellite sets: "Duskmourn Commander",
   "Duskmourn Tokens", "Duskmourn Promos". Scryfall links each one to its main set through
   `parent_set_code` (`dsc`, `tdsk`, `pdsk` → `dsk`). The flat list cannot group them, because a
   print knows its own set code only.
3. **The release year** of the edition, shown in its label or in its group's label.

A print-level `groupBy` also re-derives the same few hundred rows from about a hundred thousand
prints on every request. ADR-0032 had already noted that a `Set` table would let `/cards/sets` read
names and dates from one row per set.

Affected packages: `packages/db` (schema and migration), `packages/scryfall` (raw schema and
normalisation of `/sets`), `apps/worker` (sync step), `packages/services` (`listCardSets`),
`packages/schema` (the `CardSet` DTO), `apps/api` (route unchanged in shape, richer payload),
`packages/web-ui` / `apps/web` (symbol rendering, grouped picker).

## Current Decision

**1. A `Set` reference table**, written by the worker like `Card` / `CardPrint` / `CardFace`
(ADR-0030). It is reference data: no user owns it, and it can be rebuilt from Scryfall at any time.

| Column          | From Scryfall `/sets` | Notes                                                       |
| --------------- | --------------------- | ----------------------------------------------------------- |
| `code` (PK)     | `code`                | Natural key: the value `CardPrint.setCode` and `?sets=` use |
| `name`          | `name`                |                                                             |
| `setType`       | `set_type`            | `expansion`, `commander`, `token`, `promo`…                 |
| `parentSetCode` | `parent_set_code`     | Nullable; refers to `Set.code` by value (no FK)             |
| `releasedAt`    | `released_at`         | Nullable date                                               |
| `iconViewBox`   | from the icon SVG     | e.g. `0 0 32 32`                                            |
| `iconPaths`     | from the icon SVG     | JSONB `[{ d, evenOdd }]`: each `<path>` and its fill rule   |
| `iconSourceUri` | `icon_svg_uri`        | To re-fetch the icon only when Scryfall changes it          |

`CardPrint.setCode` stays a plain column. **No foreign key** to `Set`: the card dump and `/sets` are
two Scryfall endpoints synced in sequence, and a print must never fail to load because its set
arrived later.

**2. Sync.** A `syncSets` step runs **before** the card dump in the existing daily job. It upserts
every set (a few hundred rows, one `INSERT … ON CONFLICT`, as in #115). It downloads an icon SVG
only when `iconSourceUri` changed. The step parses the SVG into its `viewBox` and, per `<path>`, its
`d` and its fill rule (its own `fill-rule`, else its group's, else `nonzero`). It keeps nothing
else: no scripts, no other attributes, no raw markup.

**3. Serving and drawing the symbol** (amended 2027-01-01, see Evolution History). The API draws
each symbol as an SVG file at its own address,
`GET /api/v1/cards/sets/:code/symbol.svg?v=<version>`. The file holds the stored `<path>` elements
and nothing else, each value escaped. Asked for with the set's current `symbolVersion`, it is sent
with `Cache-Control: public, max-age=31536000, immutable`: a browser fetches a symbol once and keeps
it. Asked for without a version, or with an older one, it is served with `no-cache`. A set without a
symbol answers `404 SET_SYMBOL_NOT_FOUND`.

A `SetSymbol` component in `packages/web-ui` draws the file as a **CSS mask** over a box filled with
the current text colour (`bg-current`). The symbol therefore inherits the colour of its text, like
`ManaIcon`: it is readable in both themes, and can take a rarity colour later. The mask needs the
file's address in an inline style; this is a scoped exception to the no-arbitrary-style rule,
recorded in `coding-rules.md`.

**4. The `CardSet` DTO** is `{ code, name, setType, parentCode, releasedAt, symbolVersion }`.
`listCardSets` reads `Set`, restricted to sets that have at least one print, newest first. The list
does **not** carry the symbols (amended 2027-01-01, see Evolution History): `symbolVersion` is a
short opaque token, a digest of `iconSourceUri`, `null` for a set without a symbol. It changes
exactly when the sync would fetch the symbol again, so a client may keep a symbol for as long as its
version is the same. The list is sent with `Cache-Control: no-cache` and an `ETag`: a client keeps
it, and asks before each use whether it changed.

**5. Grouping in the picker** (`apps/web`, a display concern): one level, keyed by `parentSetCode`.

- A main set with children becomes a group headed by its name and **release year** ("Duskmourn ·
  2024"). The group lists the main set first, then its children.
- A set with no children stays a single option, with its year in its own label.
- Selecting stays per set code: picking "Duskmourn Commander" filters that set only.

## Rationale

- **Separation of concerns.** Set metadata lives once, in a table of its own. It is no longer
  re-derived from prints and copied onto each of them. Grouping by parent is presentation, so it
  stays in `apps/web`. The service returns flat rows carrying `parentCode`.
- **Explicit data contracts.** The DTO names every field the UI needs: type, parent, date, icon. The
  UI never has to guess from a set code.
- **Deterministic behaviour.** The sync is an idempotent upsert on the natural key. The same
  Scryfall state always yields the same table.
- **Security and clarity.** Storing only `viewBox` and path `d` strings means the UI never injects
  third-party markup. There is no `dangerouslySetInnerHTML` and nothing to sanitise at render time.
  The icon is plain data, rendered by our component in our colours.
- **Maintainability.** It follows the patterns already in place: reference tables written by the
  worker (ADR-0030), bulk upsert (#115), and a symbol component like `ManaIcon`.

## Alternatives considered

- **`<img src={icon_svg_uri}>` from Scryfall's CDN.** No storage, but the icons are black SVGs and
  an `<img>` cannot be recoloured: invisible on the dark theme, and no rarity colour. Every page
  would also depend on a third-party host at render time.
- **CSS `mask-image: url(…)` with `bg-current`, on Scryfall's file.** It does recolour the icon, but
  needs the URL in inline style, which goes against the no-`var()` / no-arbitrary-style rule in
  components. It still depends on the third-party host at render time. (Rejected in 2026-12; the
  mask came back on 2027-01-01 over a file our own API serves, see Evolution History.)
- **Path data inside the sets list, drawn inline** (the first version of decisions 3 and 4). Clean
  to draw, but the list weighed 1.85 MB. Replaced on 2027-01-01.
- **One SVG sprite for all symbols**, drawn with `<use href="sprite.svg#code">`: the text colour
  with no mask and no inline style. But 687 KB for the 369 distinct symbols (300 KB compressed),
  fetched whole for a picker that shows twenty rows, and fetched again whenever one symbol changes.
  An external `<use>` also needs the file on the page's own origin, which is true in production and
  not in development or in the journey tests (web on one port, API on another).
- **Path data per symbol as JSON**, drawn by the inline `SetSymbol`. It keeps the first rendering,
  but needs a request and a state update per visible row, and the code shows for a moment before
  each symbol arrives.
- **Store the raw SVG markup and inject it.** It recolours and works offline, but brings third-party
  markup into the DOM through `dangerouslySetInnerHTML`. That is an XSS surface for no gain over
  path data.
- **Keep the print-level `groupBy` and add the set fields to `CardPrint`.** No new table, but it
  copies set data onto every print of the set, and the parent set of a set with no print cannot be
  represented. That is the denormalisation ADR-0032 chose not to extend to sets.

## Trade-offs

**Benefits:**

- Set symbols in the picker and in the edition filter chip, readable in both themes and
  recolourable.
- Sub-editions grouped under their main set, with the release year.
- `/cards/sets` reads a few hundred rows instead of grouping every print.
- The UI keeps working if Scryfall's CDN is down: the icons are ours.

**Costs:**

- A new table, a migration and a new sync step: about a few hundred rows and a few hundred small
  icon downloads on the first run, then near-zero daily.
- `setName` / `releasedAt` on `CardPrint` become redundant for the filter. They stay for now (prints
  keep their own data) and can be revisited.
- An SVG parsing step in the worker, kept to `viewBox` + `<path d>`.

**Risks:**

- **An icon using other shapes** (`<circle>`, `<polygon>`, transforms) would lose them. Checked on
  2026-12-30 over all 369 distinct Scryfall set icons: paths only, no transform. Should one appear,
  the parser skips anything that is not a path, and `SetSymbol` falls back to the set code.
- **A set without a parent in the table** (`parentSetCode` pointing to an unsynced set). Mitigation:
  no FK; the UI treats an unknown parent as "no parent".
- **Deep nesting** (a child of a child). Grouping stays one level: a grandchild is grouped under its
  top ancestor.

## Evolution History

### 2026-12-30: Initial decision (Draft)

- Proposed a `Set` reference table synced from Scryfall `/sets`, with icons stored as path data, for
  the edition symbols (#203), sub-edition grouping by `parent_set_code`, and the release year on the
  group (or set) label. Raised by Jérémie on 2026-12-29.

### 2026-12-30: Approved

- Jérémie approved the proposal as written; status moved to Active. Implementation follows in small
  PRs: schema + migration → worker sync → service/DTO → `SetSymbol` → grouped picker + chip.

### 2026-12-30: Each path keeps its fill rule

- Checking every Scryfall set icon before the sync showed that 44 of 369 use `fill-rule="evenodd"`,
  the rule that makes inner shapes holes. It is set on a path or on its `<g>`, and one icon mixes
  both. Path data alone would have filled those holes, so `iconPaths` became JSONB
  `[{ d, evenOdd }]` instead of `String[]` (#306, before it merged). Still data, never markup.

### 2027-01-01: The list no longer carries the symbols

- **Measured** once the symbols were in the response (#322): `/cards/sets` weighed 1.85 MB, against
  0.11 MB before, uncompressed. 1.7 MB of it was the path data of 897 symbols, sent in one piece to
  a picker that shows about twenty rows, and on `main` no screen drew a symbol yet. Only 337 of the
  897 are distinct: a child set shares its parent's symbol. Raised by Jérémie, who doubted the
  design on 2026-12-30.
- **Decided by Jérémie**, between serving each symbol on its own and compressing the response (about
  0.37 MB, all symbols still sent at once): symbols are served one by one.
- **Done here:** the DTO's `icon` becomes `symbolVersion`; `listCardSets` no longer reads the path
  data; the list is 0.13 MB. The table does not change.
- **The list is revalidated**, not cached for an hour: `Cache-Control: no-cache` and an `ETag`, also
  on `/cards/keywords`. With `max-age=3600` a browser showed the previous shape of the list for up
  to an hour after a release.
- **Still to decide:** how a client gets one symbol and draws it. Decision 3 (a `SetSymbol` drawn
  from path data, in the text colour) stands until then, and no endpoint serves a symbol yet.

### 2027-01-01: One file per symbol, drawn as a CSS mask

- **Decided by Jérémie** among three ways to get and draw one symbol: a file per symbol drawn as a
  CSS mask, path data per symbol as JSON drawn inline, and one sprite for all symbols (his own
  proposal, measured: see Alternatives considered). The file per symbol is the lightest (about 1.3
  KB each, about twenty on a first display of the picker) and works the same in development and in
  production.
- **The cost accepted:** one inline style in `SetSymbol` for the file's address, as a scoped
  exception. The mask-image alternative had been rejected for that reason in the first version.
- **Done here:** the route `GET /cards/sets/:code/symbol.svg` (decision 3). A mask is fetched
  without credentials and needs CORS when the API is on another origin: the API's CORS setup covers
  it. The symbols have a rate limit of their own (1,200 a minute), so a scroll through the whole
  list does not use up the budget of the other routes. The `SetSymbol` component follows in its own
  change.
- A child set shares its parent's symbol but has its own address: the same drawing can be fetched
  under two codes. Accepted: a symbol is about 1.3 KB and is fetched once.

## References

- Issue #203 — set-symbol icon source for the edition filter and chip
- [ADR-0029](./0029-multi-face-card-modeling.md) — Scryfall fields and normalisation
- [ADR-0030](./0030-worker-database-access.md) — the worker writes reference tables
- [ADR-0032](./0032-card-search-architecture.md) — targeted denormalisation; sets left out
- Scryfall API, sets: <https://scryfall.com/docs/api/sets>
