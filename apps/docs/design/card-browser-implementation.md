# Card browser implementation handoff

Status — implementation brief for Claude and other agents. The visual direction below has been
reviewed with Jérémie in Storybook. API integration and production acceptance remain separate work.

This contract audit was written against `b11f419` and rechecked after updating the design branch to
`4269a50` (#167). The intervening changes do not alter the audited card DTOs. The shared Field now
provides automatic label/help/error associations for its Base UI controls. Recheck the target branch
before changing a contract. The current milestone starts with production browsing in `/cards`. The
design exploration includes future collection, deck and advanced-search capabilities.

## Start here

1. Read the root AGENTS.md, [working mode](../agents/working-mode.md),
   [architecture](../agents/architecture.md), [testing](../agents/testing.md) and
   [design rules](../agents/design-rules.md).
2. Read [DESIGN.md](./DESIGN.md), the current [reference models](../agents/references.md),
   [component reuse](./component-reuse.md) and the [decisions log](./decisions.md). Use ADR-0015 for
   screen review and ADR-0019 for component ownership.
3. Read the [search spec](../specs/card-search.md) and [detail spec](../specs/card-details.md) for
   product context. Their larger feature lists are backlog context. The current reviewed layout is
   described here and in the working stories.
4. Open Storybook **Screens / Card browser** and **Patterns**. Read the source in
   `apps/web/src/prototypes/card-browser/` and the [exploration log](./card-browser-exploration.md).
5. Confirm the production slice against [the roadmap](../roadmap.md) and
   [Next Up](../context/project-state.md#next-up). Stop at its PR for review.

## Authority and maturity

Use this guide with the reviewed screen stories for the accepted card layout. DESIGN.md covers
cross-screen visual rules; ADR-0015/0019 cover review and component ownership. Current typed
contracts define what production can supply. Early ASCII screens and deferred header/deck-add
proposals are planning context. Report conflicts between current references rather than inventing an
API field or changing the approved direction.

The [pattern inventory](./component-reuse.md#pattern-inventory) maps each composition and its caller
responsibilities. SearchableSelect has a dedicated component page for its bounded local
single-choice contract. A passing test suite does not certify every existing component as stable.

## Visual and interaction reference

Run `pnpm --filter @decksmith/storybook dev` from the repository root. Its default port is 6006. The
current review server may use 6008. Story IDs below work independently of the local port.

| Area                       | Story IDs                                                                                                                                   |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Standard and compact grid  | `screens-card-browser--playground`, `--compact-grid`, `--gallery-alignment`                                                                 |
| List and table             | `screens-card-browser--list-view`, `--table-view`, `--table-sorting`                                                                        |
| Mobile results             | `screens-card-browser--mobile`                                                                                                              |
| Search and filters         | `screens-card-browser--keyword-suggestions`, `--mobile-keyword-suggestions`, `--advanced-properties`, `--mobile-advanced-properties`        |
| Sort                       | `screens-card-browser--sort-popover`, `--mobile-sort-direction`                                                                             |
| Card and editions          | `screens-card-browser--card-consultation`, `--mobile-card-consultation`, `--mobile-card-title`, `--card-editions`, `--mobile-card-editions` |
| Contrast and invalid input | `screens-card-browser--light`, `--light-table`, `--invalid-price-range`, `--mobile-invalid-price-range`                                     |
| Result states              | `screens-card-browser--loading`, `--empty`, `--error-preview` and their mobile/view variants                                                |
| Detail states              | `screens-card-browser--detail-loading`, `--detail-empty`, `--detail-error` and edition/mobile variants                                      |

For abbreviated entries beginning with `--`, use the same `screens-card-browser` prefix. Inspect the
story file for the complete catalogue.

Patterns include **Form control guide**, **Sort choice**, **Search and filters**, **Results
toolbar**, **Collection indicators**, **Responsive sheets** and **Result states**. The MDX sources
live in `apps/storybook/stories/patterns/`.

### Results and search

- Use the real AppShell. The header stays above scrolling content.
- Desktop offers gallery, compact gallery, list and table through icon buttons with tooltips. Mobile
  has one layout with the card image on the left, information on the right, and deck access/options
  in the footer.
- Keep one search/filter/sort context when changing representation. Pagination applies to the whole
  result set. A filter or sort change returns to page one.
- Desktop quick controls share the search container. Selected filters appear as removable chips.
  Long text truncates within the container while its remove action stays visible.
- Mobile shows search, history and one filter action with an active count. All filter controls and
  their summary live in the bottom sheet.
- Edition and format choices support search. Edition choices show their symbol beside the name.
  Search supports both set name and code.
- Type and Oracle suggestions become chips inside their fields. Enter commits free text, individual
  removal is available, and Backspace removes the previous chip when the draft is empty. The
  reviewed local composition combines terms with AND. Suggestions have translated labels and English
  fixture values. Typed free text currently matches the fixture language. Production localization
  and query parsing follow the API contract.
- Keep card colors separate from deck color identity. The existing card-color filter matches any
  selected color. Identity means playable within the chosen colors, including colorless cards.
  Colorless alone matches empty identities.
- Numeric comparisons use exactly, at least or at most, with inclusive bounds. Empty numeric fields
  add no constraint. Zero is a valid value. Missing and variable characteristics such as `*` fail
  numeric comparisons.
- Characteristics sit last in the advanced filters under a plain label.
- A reversed EUR range shows a linked inline error and disables applying the range until corrected.
  Dismissing that sheet restores the price range from opening; other valid live criteria remain.

### Sort and contextual layers

- The trigger contains a double-arrow icon, an action label and an inner Badge with the selected
  criterion and direction.
- Direction comes first in the panel. Criteria are direct labeled choices with icons and a selected
  check. Changing criterion preserves direction, closes the panel and restores trigger focus.
- Desktop uses a popover. Mobile uses a sheet with a handle. Table sorting lives in column headers
  and announces `aria-sort`.
- Both direction choices fill the same inner height. The group owns the outer border, so the active
  fill and inactive background align.
- Menus opened inside a raised panel use the surface background. Floating panels use depth and tone,
  without ornamental outlines or popover arrows.
- A sheet keeps its title, handle and footer outside the scrollable DrawerBody. Focus rings remain
  visible at every scroll edge.

### Card identity and detail

- Desktop uses an illustration column and an information column. The left column contains the image,
  its artistic treatment and zoom interaction.
- On mobile, return navigation comes first, followed by the image, identity and rules text. The name
  and mana share a row. The name truncates visually with an ellipsis while retaining the complete
  accessible name and title. Mana stays visible. Desktop lets the name wrap beside the mana.
- Type and labeled rarity follow the name. The rarity diamond stays small.
- Rules text renders inline mana symbols. It has no visible Oracle heading or ornamental gold line.
- Edition groups its symbol/name, reference, illustrator and EUR price on all screen sizes. Metadata
  shares one type size, consistent row gaps and aligned labels/values. The edition browser has a
  clear return path.
- Separate the Edition block from rules and the deck block. Keep one full-width boundary before
  legalities. Avoid extra lines between deck rows.
- Legalities follow the main columns, just before rulings. Start with common formats, then disclose
  the full list. Statuses combine text and icons. Use a red cross for unavailable, a ban icon for
  banned and a distinct restricted status.
- Originals and proxies are separate quantities across all printings. Omit zero values on result
  cards. Standard cards use labeled medium badges. Compact cards can use small icon/count badges
  with an accessible label.
- Deck quantities mean copies present in each deck. Open the full deck list from its dedicated
  action. Show the explanation at readable body size.
- Preserve search, selected view, sorting, page, scroll position and focus when returning from
  detail or editions.

### Form field contract

Input, InputGroup, SelectTrigger, SearchableSelect, NumberFieldGroup and Textarea share the internal
field-control styling. Use surface backgrounds, semantic interactive borders and one 2px focus ring
with no offset. A composed field owns the border/ring. Error and disabled treatment follow the same
contract.

Use controlSize for Input, InputGroup, SelectTrigger and SearchableSelect. NumberFieldGroup keeps
size. Small is 32px, medium is 36px and large is 44px. Callers choose responsive sizes. Compare
states in Storybook Patterns → Form control guide before adding an override.

Use Field for one logical field. Its label, description and error connect through Base UI. Keep
explicit ID/description wiring for custom controls that do not participate in that context. Use Text
for a section-level explanation outside a Field; FieldDescription is not standalone typography.

## Visual implementation

Use semantic tokens and existing typography/components. Keep the approved mana-tinted static
surfaces. Gallery images breathe within their tile. List and mobile thumbnails preserve printed
corners. The table concentrates its mana gradient near the card name, with distinct opacity for
light and dark surfaces.

Desktop toolbars use small controls. Mobile actions keep touch targets and readable labels. Hover,
focus and selected state have visible cues. The layout must work at 320px, intermediate widths with
the rail open, and desktop.

## Integration map

| Need                      | Current source                                                   | Implementation guidance                                                                                          |
| ------------------------- | ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Browse route              | `apps/web/src/routes/_authenticated/cards/index.tsx`             | Extend its validated URL state. It already calls useCardSearch.                                                  |
| Search query and response | `packages/schema/src/card/search/search.ts`                      | Reuse the Zod contract and paginated envelope.                                                                   |
| HTTP client               | `packages/api-client/src/modules/cards/cards.ts`                 | Search, autocomplete, getCard and getCardPrints exist.                                                           |
| Query/cache               | `packages/query/src/hooks/use-card-search/use-card-search.ts`    | Preserve keepPreviousData during page/filter revalidation. Add detail/print hooks following package conventions. |
| HTTP routes and mapping   | `apps/api/src/modules/card/`                                     | DTO changes need matching route, mapper and service tests.                                                       |
| Data search               | `packages/services/src/card/card-service/card-service.ts`        | Add server-side matching and total counts for any contract extension.                                            |
| Card and printing data    | `packages/schema/src/card/card.ts`, `card-print.ts`, `prices.ts` | Keep Oracle identity separate from printing identity and prices.                                                 |

Use the router's search state for shareable criteria and pagination. Transient panels, input drafts
and hover remain local. Keep view/scroll restoration consistent with the router conventions. Use
Query for remote state and typed api-client methods for HTTP.

Choose detail/edition URLs and printing selection persistence as part of the production route
design. The prototype's hash navigation and local component switching demonstrate behavior. Their
route shape is illustrative.

## Contract audit and gaps

| Capability                             | Current contract                                                                   | Production work or distinction                                                                                                                              |
| -------------------------------------- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Text search                            | query searches name, type and Oracle through English full-text search              | Prototype substring matching is a visual aid. Preserve the service's search semantics.                                                                      |
| Card colors                            | colors, CSV array, OR matching                                                     | Reuse. Validate the colorless behavior against actual stored empty arrays.                                                                                  |
| Rarity                                 | rarities, CSV array                                                                | Supported at Oracle-card level across printings. It does not choose the displayed printing.                                                                 |
| Edition                                | sets, CSV array                                                                    | Supported at Oracle-card level. The prototype checks the displayed printing. Resolve the matching-print projection explicitly.                              |
| Mana value                             | cmcMin, cmcMax                                                                     | Equality sets both bounds. At least sets min, at most sets max.                                                                                             |
| Format                                 | format, FormatSchema                                                               | Service currently keeps only legal cards. The prototype also accepts restricted. Resolve this semantic difference before exposing the filter as equivalent. |
| Sorting                                | relevance, name, cmc, released                                                     | Descending and the prototype's type, edition, inventory, deck-count and price sorts need contract/service work.                                             |
| Identity, finishes and characteristics | Card/detail data exists                                                            | Dedicated search parameters and service matching remain necessary. Finishes apply to the selected printing.                                                 |
| EUR bounds                             | Detail printing prices exist                                                       | Search bounds and printing-consistent price ordering are missing. Unknown prices remain null and sort last in both directions.                              |
| Result printing metadata               | SearchResult contains oracleId, name, manaCost, typeLine, colors, cmc and imageUrl | The gallery also needs a coherent displayed-print projection with print ID, set, number, rarity and EUR price. Avoid one detail fetch per result.           |
| Printing order                         | getCardPrints supports date or name                                                | Additional ordering needs its own contract and service support.                                                                                             |
| Illustrator                            | Fixtures provide artist                                                            | CardPrint DTO/schema in this baseline has illustrationId, without the artist name. Requires data/contract work.                                             |
| Rulings                                | Local fixture content                                                              | No matching rulings field or endpoint exists in this baseline. Requires data/contract work.                                                                 |
| Inventory and deck usage               | Fixtures provide owned, proxies and deck lists                                     | Requires authenticated user-scoped projections. Unknown inventory is distinct from a confirmed zero.                                                        |
| Set catalogue/icons                    | Eleven fixture symbols bundled locally                                             | Production needs a catalogue/source strategy, plus a graceful missing-symbol fallback.                                                                      |
| Personal tags, groups and query syntax | Future design proposal                                                             | Further prototyping and API design remain pending.                                                                                                          |

The full detail DTO includes legalities and prints. It can drive the core read-only detail/edition
experience once query hooks and routes are added. Prices are decimal strings or null. Use the
existing EUR fields and price helpers, preserving precision. The finish prototype displays the
existing EUR price without claiming a finish-specific quote.

Search and pagination must operate across the full dataset on the service. Filtering or sorting a
fetched page locally changes totals and yields incorrect results. Extend the DTO, mapper and service
together where required.

## Prototype composition map

The reviewed JSX is separated into focused app compositions. Their Storybook screens and interaction
tests remain the acceptance reference.

| Responsibility                           | Local source                                                                                                                            |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Search, recent searches and active chips | BrowserSearchField, BrowserSearchHistory, BrowserHistoryInput, BrowserHistoryPanel, BrowserActiveFilters                                |
| Filter sheet and field groups            | BrowserFilterPanel, BrowserFilterControls, BrowserManaFilter, BrowserAdvancedFilters, CardPropertyFilters, KeywordFilterField           |
| Sort, representation and pagination      | BrowserSortControl, BrowserSortDirection, BrowserResultsToolbar, BrowserPagination                                                      |
| Result rendering                         | MobileCardResults, GalleryCardResults, ListCardResults, TableCardResults                                                                |
| Shared card context                      | CardOptions, CardImage, EditionCode, DeckUsage, CardCopyBadges                                                                          |
| Detail rendering                         | CardDetailIllustration, CardDetailIdentity, CardDetailInformation, CardDetailDecks, CardLegalities, CardDetailRulings, CardEditionsView |
| Local prototype state                    | use-browser-controller, use-card-results-model, use-folio-model                                                                         |
| External browser lifecycles              | use-card-navigation                                                                                                                     |

All files are under `apps/web/src/prototypes/card-browser/`. The local controllers coordinate
fixtures and preview-only state. Production adapters must use route/query contracts instead of
treating these controllers as remote-data infrastructure. The hook test harness is test-only. It
uses React's native APIs and adds no dependency.

`apps/web/src/prototypes/` is Storybook-only reference code: no route points to it, so it never
ships in the production bundle. A lint wall (`.oxlintrc.json`, proven by `pnpm walls:prove`) forbids
anything outside `prototypes/` from importing it, so a production screen can never pull prototype
code into the bundle by accident. The wall self-retires when the directory does. Port each reviewed
composition into a real feature under `routes/`/`components/` with its own colocated story (the
permanent visual baseline), and delete the prototype piece once its callers and prototype stories
have migrated.

## Reuse and migration

Reuse the public controls in web-ui, including SearchableSelect, NumberField, InputGroup, Tag,
Badge, ResponsiveMenu, DrawerBody and MTG primitives. Keep the card-specific filter, identity,
inventory and deck compositions in apps/web. The sort pattern is documented composition. Promote a
generic component when real uses establish its shared contract under ADR-0019.

Port reviewed rendering into a feature composition driven by typed props and query results. The
prototype's PrototypeFrame, fixtures, parser, local matching, mock retries, mock account mutations
and print navigation remain Storybook utilities. Keep the stories to preserve the visual baseline.

Replace fixture fields with supported data projections. An unavailable source must render an honest
unavailable state or a scoped omission. Preserve unknown versus zero inventory and missing versus
zero prices. Retire a prototype helper only after its callers and stories have migrated and the
remaining uses have been checked.

## Suggested delivery slices

These slices organize dependencies. Jérémie chooses the next production PR against the roadmap.

1. Production browse UI, URL criteria and pagination using current supported contracts, with the
   displayed-print metadata projection needed for fidelity. Include ready, loading, empty, retry and
   the browse journey.
2. Read-only card detail and printing routes, query hooks, focus/scroll return and the shared
   responsive layout.
3. Advanced search contracts and full-dataset matching, including explicit sort direction and
   printing-consistent filters. Resolve format/restricted semantics as part of the contract.
4. User inventory/deck projections as their milestone services become available. The add flow,
   personal tags and full query syntax follow further design review.

## Decisions to settle in the relevant slice

- Which printing should represent a search hit when edition, rarity, finish and price constraints
  are combined? Return its ID and metadata together.
- Should restricted cards appear in a chosen-format filter? The current service and prototype
  differ, as recorded above.
- Which detail and edition URLs identify the selected printing and restore the previous results?
  Follow the existing router conventions.
- How should unknown user inventory appear before authenticated projections are available? Keep that
  state distinct from the existing hide-zero rule.
- Which production source supplies set names, symbols, artists and rulings? The bundled fixture
  assets and hardcoded ruling are examples.

These are explicit integration choices. Resolve each when its slice reaches implementation and
record the answer in the appropriate spec or ADR.

## Acceptance checklist

- Match the reviewed layouts and current component sizes in both themes.
- Cover 320, 390, 768 and desktop widths with the rail open.
- Exercise keyboard focus, touch actions, sheet dismissal and return focus.
- Preserve URL/query/view context, pagination, printing and scroll on return.
- Distinguish initial pending, background refetch, empty, failure and retry. Share ready/skeleton
  geometry. Initial pending has no live images.
- Keep decimal prices and unknown values correct. Announce invalid ranges.
- Test long names, long chips, null images/prices, zero quantities, absent and variable stats, and
  missing metadata.
- Add contract/mapper/service tests in the same session for backend changes. Add the route journey
  and keep the interactive Storybook coverage.
- Inspect every changed screen in Storybook before calling it ready.
- Follow the delivery guide and PR template. Jérémie reviews the production PR.

## Review before integration

The design PR must receive the cross-agent review required by the current delivery rules before
merging. Ask Claude to review the branch diff against the drift families and the approved stories,
not to implement the production page during that review. The specialist reviews and browser tests
are evidence for the covered cases, not certification of every component in web-ui.

For the review, use:

> Review PR #163 without editing or merging. Read AGENTS.md, the delivery guide and drift families,
> then this handoff and Storybook Patterns. Check package ownership, current control contracts,
> meaningful interaction/state coverage, documentation contradictions and fixture assumptions.
> Compare the affected screens in both themes and on mobile. Report reproducible defects with file
> references and severity. Keep future designs and missing API data separate from regressions. Do
> not begin production integration.

## Handoff procedure

After Jérémie reviews and merges the design PR, start a separate worktree from current origin/main.
Read AGENTS.md and current reference models before writing new files. Re-audit the contracts: the
versioned audit above is a baseline, not a reason to overwrite later work.

Propose one production slice for the current milestone, with its API gaps and route decisions. Once
agreed, keep the production composition renderable in Storybook with the same fixture content.
Compare matched content and viewport against the reviewed reference in both themes at 320, 390, 768
and desktop widths. Keep fixture controllers and mock mutations out of production adapters.

Deliver the slice with route/query/contract tests and visual-state coverage in one PR. Jérémie
reviews before the next slice starts.

## Suggested starting prompt for Claude

> Read AGENTS.md, the current reference models and apps/docs/design/card-browser-implementation.md.
> Inspect Screens / Card browser and Patterns, and compare the current target branch's contracts
> with the guide's audit. Propose the first production slice for the Build a deck milestone,
> identify its missing data and route decisions, then implement the agreed slice using the reviewed
> compositions and public controls. Keep the rendering available in Storybook with matching
> fixtures, compare both themes and responsive states, and add tests in the same change. Preserve
> the reviewed visual direction; report conflicting references and missing contracts. Stop at the
> slice's PR for Jérémie's review.
