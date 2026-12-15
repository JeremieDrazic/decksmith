# Card browser exploration

Status: Storybook prototype. Working visual direction agreed with Jérémie; production integration
and final screen acceptance remain pending.

## Scope

Explore `/cards` → refine results → consult a card → return to the same results. This supports the
**Build a deck** milestone. The prototype uses the real `AppShell`, existing design tokens and
`@decksmith/web-ui`, with local fixtures and no backend or database connection.

Mythic Tools is Jérémie's functional reference, not the visual model. The first usable draft was too
similar visually to competing tools. Subsequent feedback established a more artistic folio
composition, more breathing room between cards and mana-colour atmosphere.

## Component review

See [component reuse](./component-reuse.md). Start in **Screens / Card browser**. The following
decisions describe the prototype and the next design pass. Candidate names are descriptive and do
not imply a public export.

| Need                                 | Decision                                                        | Evidence and next step                                                                                                                                                             |
| ------------------------------------ | --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Action menus                         | Reuse `ResponsiveMenu`                                          | Account and card options already share the desktop menu and mobile sheet. Keep action labels and handlers with each caller.                                                        |
| Filter sheet                         | Extend `Drawer`                                                 | `DrawerBody` scrolls between the title and `DrawerFooter`. The filter form and sort menu use it. See **Components/UI/Drawer/Long Form** for the focus and dismissal checks.        |
| Search and mana comparison           | Compose `InputGroup`, `ToggleGroup`, `Select` and `NumberField` | The screen owns the comparison operator, filter state and result count. Keep removal of incompatible filters local.                                                                |
| Mana, rarity and edition             | Reuse `ManaCost`, `ManaSymbol`, `RarityBadge` and `Tooltip`     | The edition trigger sits outside the card button and shows its full name on keyboard focus or hover.                                                                               |
| Deck usage and recent searches       | Keep local                                                      | Both switch between popover and sheet. Their focus and selection behavior differ. Compare a third context before sharing this switch.                                              |
| Card identity, inventory and actions | Keep local                                                      | Compare Cartes with actual Collection and Deck Builder implementations before extracting. Separate original and proxy counts from quantities already in decks.                     |
| Results, sorting and pagination      | Keep local                                                      | The current modes belong to one browser. Compare the next list screen before defining a shared toolbar or pagination API.                                                          |
| Loading and mana effects             | Reuse `Skeleton`, keep layout and shader local                  | Reuse the ready layout for loading. Static mana panels are the default in all five layouts. Keep the optional incense renderer in comparison stories.                              |
| Format availability                  | Reuse `Collapsible` with a local status list                    | The detail response supplies `legalities`. The screen selects the initial formats and translates the four statuses. Compare **Legalities** and **Mobile Legalities** in Storybook. |
| Retirement                           | No component selected                                           | The unused popover arrow option was removed after checking callers and updating stories. Tooltip arrows remain optional.                                                           |

## Card journey review (2026-12-14)

The following changes are implemented in Storybook and await final visual acceptance. These
observations supersede the earlier iteration notes below.

| Task                      | Check in Screens / Card browser                                                                                                                                                                                                 |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Search with the rail open | At 768 px, input, history or clear, and filters remain on one line. The quick selectors require 43 rem of search container width.                                                                                               |
| Read two results          | Mobile at 390 × 844 places the first row at 219 px. The second row ends at 699 px with its actions visible above navigation.                                                                                                    |
| Recover a query           | **Conflicting Filters** uses Lightning Bolt and green. Remove the filter in the sheet or from the empty state. A check identifies selected mana. Mana value comes before rarity.                                                |
| Compare results           | **Table Sorting** switches views on page two. Preserve the sort key, direction and page. Name and actions fit at 1280 px. Narrow tables scroll horizontally inside the results.                                                 |
| Browse the grids          | Compare **Playground** with **Compact Grid**. Gallery uses a 16 px gap below the image, then name and price, edition and quantities. Align actions along each row's bottom.                                                     |
| Identify stock            | Show only positive original and proxy counts, with a named deck list showing demand. One page needs no pagination. Review marks survive an empty result.                                                                        |
| Read a card               | **Mobile Oracle** uses a height-sensitive illustration, tap-to-enlarge and a local jump to the full-width dated rulings. Keep the desktop folio.                                                                                |
| Compare printings         | **Compare Printings** shows distinct thumbnails, artists, codes, numbers and fixture EUR prices. Stock covers all printings. Cultivate has a ruling, Lightning Bolt has a known empty list, other fixtures have no ruling data. |
| Verify contrast           | Compare Arcane Signet and Beast Within in both themes. A stronger colourless tint reaches the far edge. Fields use `border-interactive` and floating panels remain borderless.                                                  |

The browser, detail and editions each expose loading, empty and error examples including mobile. Use
`state`, `detailState` and `editionsState` independently. Retry changes only the failed step. The
fixture set models more sort keys than the search API currently supports. Rulings and the additional
printing examples are local projections. Image credits live in
`apps/storybook/public/prototype-cards/credits.json`.

## Working visual direction

- Four desktop result views: images, compact grid, list and table. Search, filters and local review
  marks survive view changes. Mobile uses one portrait layout with the image on the left.
- Full-page consultation pairs an angled MTG card and faded illustration crop with a readable
  rules/collection column. Mobile presents the name before the illustration. Artist credits stay
  visible. Back restores filters, scroll position and keyboard focus.
- Original quantities, owned proxies and named deck usages are distinct. System counts use `Badge`;
  the local “Review later” annotation uses `Tag`. Responsive options menus support consultation and
  reversible local marking; they do not simulate server mutations.
- **Current comparison.** `panel` is the default for desktop and mobile results. The entire result
  carries the card's mana tint, with 65% of that tint across list and table rows. Retain the 1px
  image lift. The default mounts no WebGL canvas. Use **Fine Incense** to compare the earlier ribbon
  and hover treatment before final sign-off.
- Keep the active-filter count opaque when it crosses a border. The existing `Badge` accepts
  `bg-accent`, `text-on-accent` and a surface-coloured ring. The filter trigger announces the count.
- Put format legality directly after Oracle text. Start with Commander, Modern and Standard. Add
  Pioneer, Vintage and Legacy on desktop. Show the remaining supplied formats on request. Pair text
  with icons. Distinguish an unavailable format from an explicit ban or restriction. Missing data
  does not imply a ban. The 16 local fixtures include a Scryfall snapshot keyed by Oracle ID. These
  values do not update live. Use Sol Ring to exercise all four states.
- Existing Outfit/JetBrains Mono typography, warm dark/parchment backgrounds and semantic controls
  remain. MTG colours are decorative, never substitutes for status colours.

## Incense and pointer interaction (comparison only)

Three examples remain available: fine incense, diffuse mist and denser arcane smoke. They share one
source card/colour in the comparison. The preferred smoke variant is **incense**.

The native WebGL shader integrates 12 density samples through a shallow 3D volume. This is a
volumetric rendering effect, not a persistent fluid simulation or a claim of photorealism. Normal
screens reuse one canvas, capped at a 384px render edge and 24fps. It pauses when idle, hidden or
offscreen. Reduced motion creates no WebGL context; unsupported WebGL retains the static colour. The
explicit comparison intentionally runs three independent previews.

Appearance combines a short 180ms envelope with local formation over roughly 500ms. Departure fades
over 260ms. The contour is softly attenuated in the gutter, with 12px extra gallery surface or 4px
in the compact grid, preserving MTG image size and space around names/tags.

The cursor bends nearby wisps and partially thins their density without a hard circular hole.
Coordinates follow over 70ms; pressure builds over 150ms and releases over 320ms. Mouse movement
updates renderer state without React renders per move. Depth falloff makes deeper layers respond
less. Radius is deliberately local, approximately 60px on a normal card.

Jérémie tried a stronger version, then explicitly requested the **previous, quieter setting**:
radial displacement 0.30, tangential displacement 0.08 and density attenuation 0.45. Preserve this
choice unless he requests another change.

## Consultation continuity

Only the clicked image is named for the native same-document View Transition. Missing images, table
rows, unsupported browsers and reduced motion use instant navigation. The page itself does not
slide. The outgoing root snapshot stays opaque while the incoming view fades over it; HTML and body
both paint the semantic background, preventing exposure of a transparent/white browser canvas.
Controlled samples at 0/75/150/225/300/450ms retained an opaque dark background.

Page/slow/story duration tokens are emitted statically for the separately imported animation CSS;
their existing values and reduced-motion overrides are retained.

## Data and assets

Search currently supplies name, mana cost, type, colours, mana value and one image URL. It does not
supply print metadata, owned quantities, proxies or deck aggregates. The prototype explicitly
combines DTO projections with fictitious personal data. The current collection schema has no
owned-proxy quantity. No schema/API changes are proposed here.

Owned proxies are not inferred from missing originals. Deck quantities are desired card counts, not
physical allocations; never sum deck usage to infer the number of copies owned. Local search is
simple fixture matching, not a Scryfall query parser or production domain implementation.

Images/art crops and fonts are local Storybook assets, with source/artist credits and font licences
alongside them. Card imagery belongs to Wizards of the Coast and its artists. Theme/language/fold
may still write the shell's ordinary localhost preference cookies. No new dependencies are added.

## Review and verification

Loading, empty, retry/error, missing-image, mobile and light/dark stories accompany the views.
Interaction/a11y stories cover filters, view changes, consultation/back, options, ribbon
replacement, edition tooltips, dismissible filter chips, pagination, sorting and pointer pressure.
The shader also has isolated comparison stories.

Open `http://localhost:6008/?path=/story/screens-card-browser--playground` after running
`pnpm --filter @decksmith/storybook dev --port 6008 --no-open`. Compare atmospheres at
`components-app-mana-mist-canvas--compare-styles`, or `--smoke-only`.

Printing selection, deck navigation/editing, pricing history and production router integration
remain outside this prototype. Keep components local until repeated needs justify promoting a
pattern into the design system. Record further accepted choices in the existing design docs.

## Search and density iteration (2026-12-13, historical)

- Compose search, mana and rarity selectors, advanced filters and removable filter chips in one
  surface. On small screens the controls wrap within that surface; advanced filters use the existing
  bottom drawer. Recent searches are session-local and recorded on Enter.
- View switches use icons with accessible names and tooltips. Image and compact grids retain the
  incense renderer; list and table never mount a smoke canvas.
- Remove the image-stage separator and diamond. Preserve image breathing room and mana atmosphere.
- Deck badges open a popover with every deck and quantity; no deck name is shown inline.
- List rows are individually spaced, with thumbnail, identity, counts and trailing options. Mobile
  moves collection counts and EUR price onto a second compact line.
- Table headers own sorting, including direction and `aria-sort`. Pagination uses 12 local fixtures
  per page, resets on filtering/sorting, and survives consultation/back.
- Edition codes reveal their full name in tooltips. The selected print is repeated in detail.
- Detail separates Oracle text, dated clarifications, selected printing and personal usage.
  Cultivate uses a real clarification from the official Strixhaven release notes (2010-08-15 ruling,
  paraphrased). Other fixtures exercise the empty clarification state. The API remains unchanged:
  legalities already exist in the card schema, rulings do not. This prototype does not imply
  complete ruling coverage or production integration.
- Focus mode remains desktop-only in the real shell. Page content forms a base stacking context;
  sticky header sits above content, portal overlays retain their own semantic layers.
- The custom `--z-*` token namespace does not generate Tailwind utilities automatically. Explicit
  token utilities now implement those layers; values remain unchanged.

Visual checks for this iteration covered 320, 390, 768 and 1440px widths. On narrow screens the mana
selector uses an icon and the rarity selector a short label, keeping all filter actions on one row
inside the search surface. Filter chips use the existing dismissible Tag. Edition triggers sit
outside the card-opening button so hover and keyboard focus reveal the full name without navigating.
Pagination scrolls to the result toolbar below the sticky header. Unknown EUR prices remain last for
both table sort directions.

## Density and surface revision (2026-12-13)

Requested direction: desktop controls use the existing small variants (32px); touch targets remain
44px on mobile. Mana filter tags use canonical pip backgrounds/foregrounds rather than the generic
accent tone, with compact 24px desktop dismiss targets. The composed search is one InputGroup; its
input and textarea clear their own focus offset, leaving the container as the single focus
indicator. Mana selectors leave padding for the focus ring inside scrolling bounds.

Popover no longer exposes or renders an arrow. Floating panels (popover, drawer, select, menus,
dialog) have no ornamental border; semantic popover/overlay shadows use depth without rim-light.
This changes the shared design system, so its stories are included in regression checks.

Card detail puts a quiet results link above the identity in the information column. Dated rules span
the whole page below the two columns. Edition is labelled simply “Edition” and links to a separate
local screen; its back action restores the detail scroll position. Birds of Paradise and Cultivate
exercise three edition rows; other fixtures exercise a single-edition preview. Edition identifiers
used for comparison include M11 #165 and RVR #133 (Birds) and M21 #177/#317 (Cultivate). This is a
local presentation fixture, not a print-search API integration.

## Desktop history and mana comparisons (2026-12-13)

Remove the duplicated edition name above the card identity; retain it only in the Edition section.
Recent searches no longer occupy a permanent row: focusing an empty search or pressing its history
icon opens a non-modal, borderless suggestion popover anchored to the composed field. Typing
dismisses it; Arrow Down enters the suggestions, arrow keys move between them, Escape closes them,
and selecting a query restores search focus. History remains session-local.

Reuse NumberField (including decrement/increment) for mana value. Keep its comparator separate:
Exactly (=, default), At least (≥), At most (≤). Bounds are inclusive and a blank value means no
mana filter. Chips include both operator and value. The existing query schema already supports
cmcMin/cmcMax: exact uses both bounds, at least only min, at most only max. This remains a local
prototype projection and does not change the API.

The shared top bar is now 48px on desktop and 56px on mobile; the desktop rail brand block aligns at
48px. This recovers vertical space without shrinking the card illustrations.

## Loading fidelity and error prominence (2026-12-13)

Loading now renders through CardResults itself, sharing every breakpoint, image frame, text metric,
badge, trailing option, table column and pagination footprint with the ready view. Each page
reserves 12 results. Local fixture text is used only to reserve wrapping/intrinsic widths; the
loading projection is inert and hidden from assistive technology, with no image requests or WebGL
canvas. Actual text is painted transparently and replaced by neutral placeholder shapes. The result
count reserves its ready footprint and announces loading separately to avoid toolbar wrapping
shifts. Reduced motion disables the pulse.

This is a Storybook fixture technique, not an instruction to fetch live card data for a skeleton:
production should retain known rows during revalidation or provide anonymous loading descriptors
through the same layout. Do not copy separate approximate skeleton markup per view.

Storybook preloads its existing local font files while preserving font-display: optional. Without
preloading, visible and transparent text could lock different fallback-font metrics for a page,
causing inconsistent wrapping despite identical CSS. The prototype uses no additional dependency.

Manual geometry comparison measured 0px displacement across images, text/badge slots, result rows,
table headers and pagination in all four views at 320, 390, 480, 768 and 1440px widths. Loading
stories cover desktop/mobile and light mode; interaction checks verify hidden text, inert controls
and no image/canvas rendering.

Errors now have a dedicated surface, semantic red edge/icon, stronger heading and prominent retry
action. The panel is an alert; retry preserves the current search/filter context. Error previews
cover gallery/list/table, mobile and light mode.

## Mobile hierarchy and surface contrast (2026-12-14)

The mobile result screen has one portrait-card layout; desktop view-mode choices do not appear on
mobile. Each result groups the MTG image on the left and a short information stack on the right:
name and type, mana cost, rarity and set, then only positive collection/proxy quantities. A missing
quantity is omitted entirely. Price, a prominent “View N decks” action and card options form a
separate footer. The deck action opens a bottom sheet with every deck and its card quantity; no
first deck name is exposed inline. Cards with no deck usage omit that action.

Mobile keeps exactly one top-level Filter action. It opens a bottom sheet containing all filters;
quick selectors and selected-filter chips stay out of the main result screen. Sheets have a
centered, 44px-target grip that closes them, and mobile uses no popovers. The mobile card atmosphere
is a static mana-tinted surface across the UI card; it does not use smoke or shader rendering.

The shared surface palette now separates layers by tone without ornamental borders: light page
background #f1eff6, surface #faf9fd, raised surface #ffffff; dark raised surface #2b2740 and hover
surface #38324f. Reuse these semantic tokens for floating panels and controls instead of adding
rims. Keep text on semantic foreground tokens; do not use white text on beige surfaces.

## Search and card detail design proposal

### Search

Keep the search bar focused on text and quick access. On desktop, open advanced criteria in the side
drawer. On mobile, use a single filter button with an active count and a bottom sheet. Keep the
results count and clear/apply actions in the drawer footer while its body scrolls. A criterion
counts only when it contains a value. Desktop chips identify and remove each applied criterion
individually.

| Group           | Proposed controls and behavior                                                                                                                                                                                                                                                                                         |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Color           | Use labeled mana toggles for the card colors. Add a distinct color identity control for Commander deck building, with a deck-color context and subset matching. Include the colorless case explicitly.                                                                                                                 |
| Rarity          | Use chips combining a rarity marker and the name. An empty selection means all rarities. Keep the desktop quick select for narrow toolbars.                                                                                                                                                                            |
| Printing        | Use the shared searchable field for editions. Match names and codes and show the edition symbol beside the choice and the selected name. Group finish and price with the edition so that the constraints apply to a single matching printing. Show the selected printing in each hit when it differs from the default. |
| Format          | Choose a format, then filter to cards that can be played in it. Show restricted status separately in the result. Add status ordering only when a format is selected and users need to compare a batch.                                                                                                                 |
| Card properties | Start with type and Oracle text. Expose mana value, power, toughness, defense and loyalty with the same comparison control. Missing values are excluded from numeric comparisons. Variable values keep their printed label.                                                                                            |
| Tags            | Group suggestions by personal tags and reference tags. One group matches all its terms. Extra groups match any group, and exclusions apply to every group. Introduce those options progressively as users add terms.                                                                                                   |
| Query syntax    | Offer syntax examples and validation inline. Document the subset supported by the eventual search service and identify unsupported clauses before submitting. Resolve personal tag terms locally in the app query model.                                                                                               |

On phones, open complex editors inside the filter sheet and provide a clear return path to the
summary. Use the same state and terminology across sizes. Preserve values through empty and retry
states. Separate “no matches” from invalid ranges and unsupported search syntax. Keep missing price
distinct from zero. Treat a price range as inclusive, and show EUR on both bounds.

### Card detail

- Lead with the card name, mana cost, type and labeled rarity. Keep the artwork and zoom next to
  this identity. Show Oracle text with inline mana symbols.
- Keep edition, finish and price together. Link to the printing browser with return position and
  focus preserved. Show per-print quantities when supported.
- Repeat the same labeled original, proxy and deck indicators across search, collection and detail
  at appropriate density. Deck quantities describe copies present in each deck. Hide zero counts on
  card surfaces.
- Prototype an add action beside edition navigation. Offer a choice of collection or deck, select a
  printing and quantity, then show confirmation. Offer a proxy option in the applicable flow and
  keep the result visible on the card.
- Place legality below the main information, just before rulings. Lead with the most-used formats,
  with an expandable full list. Use a red cross for unavailable formats and a distinct ban symbol
  for banned cards.
- Attach personal tags near collection information. Show public function tags, card statistics and
  additional price providers only when their data and provenance are available.

The Storybook implementation covers the compact actions, full-width legality section, inline Oracle
symbols, and local edition, format, type, Oracle text and EUR range criteria. Color identity,
finish, statistics, grouped tags, query syntax and the add flow remain design proposals for
subsequent prototype passes. The edition criterion currently matches the displayed printing in the
fixtures.

For desktop gallery and list views, one sort popover lists the criteria directly below the explicit
ascending/descending control. The table keeps sortable column headers and mobile keeps a sheet. Put
the direction control first in both panels. The mobile trigger shows the current criterion and
direction, and changing the criterion preserves the direction. Use the same filter fields in the
side drawer and bottom sheet, with SearchableSelect for edition and format and NumberField for
decimal prices. Keep a focus gutter around the scrollable filter fields.

In the table, confine the mana gradient to the title cell. Use a stronger gradient on dark surfaces
and a softer tint on light surfaces.

The gallery gives the name its own line, then pairs edition with print price. Originals and proxies
occupy a separate row and deck usage sits in the footer. Tile heights match across the page. List
and mobile thumbnails preserve the printed corners of the source image.

Edition symbols come from the Scryfall set metadata and are bundled with the Storybook fixtures. The
name or code stays visible beside each decorative symbol. Search results expand inside the filter
panel. Allow keyboard selection, clearing the criterion, and a visible empty state.

Menus opened within a raised filter or sort panel use the surface token for their background. This
gives a darker inset in the dark theme and a subtle tint against the white raised surface in the
light theme. Retain the semantic foreground and hover colors. Rarity options and the selected value
show a small diamond beside the name. The all-rarities option keeps its text label.

## Advanced property filters proposal

The local prototype now exposes color identity, displayed-print finishes and numeric characteristics
inside the advanced panel. Identity selection describes colors available to the deck and uses subset
matching, including colorless cards. Choosing colorless alone matches empty color identities. Reset
removes the identity constraint. Keep this control distinct from the existing card-color filter,
which matches any selected card color.

Finish selection matches the displayed printing. One printing may offer several finishes. Its price
remains the existing fixture EUR price, without a finish price claim. Numeric characteristics use
exactly, at least or at most with inclusive bounds. Zero and negative printed numbers remain valid.
Absent and variable values are excluded from numeric comparisons. Empty values leave the criterion
inactive.

These are Storybook interactions for visual review. The schema contains the underlying data, while
production search support follows the corresponding API work. The scope extends beyond the first
browse milestone with explicit design exploration approval. Public fixture metadata was refreshed
from Scryfall.

Characteristics appear last in the advanced panel, with a plain section label. Mobile uses explicit
comparison segments above the numeric field. Desktop uses the existing comparison Select. Shared
Select, NumberField, ToggleGroup and Collapsible remain generic. This composition and Commander
identity semantics remain in the card-browser prototype for visual validation.

## Keyword suggestions and spacing review

Type and Oracle fields combine committed chips and editable text. Suggestions commit a term in the
field. Enter commits free text, and each chip can be removed individually. Backspace on an empty
draft removes the preceding chip. All terms in one field must match. Suggestions display translated
labels and match the English rules/type snapshot. Free text currently matches that snapshot
language.

Use compact controls on desktop and 44px targets on mobile. Keep characteristics last in the
advanced filters, with no additional collapse trigger. Let spacing separate filter groups. Card
detail keeps the full-width legality boundary and legality rows, while Oracle, collection and deck
groups use spacing.

The sort trigger pairs a double-arrow icon and a short action label with an inner badge containing
the current criterion and its direction icon. Its panel lists criteria directly with identifying
icons and a selected check. Direction stays first. Selecting a criterion closes the panel and
preserves direction. The same trigger composition opens a bottom sheet on mobile.

Card rules appear directly beneath identity information. The visible Oracle heading is omitted, with
spacing and the edition divider preserving the hierarchy.

The accepted sort composition is documented under Storybook Patterns → Sort choice, linked from
Start here and Results toolbar. The direction group owns one outer border and both choices fill the
same inner height. Card identity pairs the title with a non-shrinking mana cost. Mobile truncates
the visible title and keeps its full accessible name.

On mobile, keep the space below the card image clear. Move the illustrator credit to Edition and
show the set code only there. Pair the edition name with its local set symbol. The rules block has
no ornamental gold line above its text.

Edition owns the set symbol and name, printing reference, illustrator and EUR price on every screen
size. Use one metadata text size, consistent row gaps and label/value alignment. Reserve the desktop
left column for the illustration and its zoom interaction.

## Cross-view visual review

Reviewed gallery, compact grid, list, table, card detail and result states at 320, 390, 768 and
1440px in the applicable themes. Preserve the accepted composition. Standard collection badges use
the medium size for legibility, with compact badges reserved for the dense grid and numeric table
cells. Mobile result names and card types use body sizes with clear hierarchy. The deck action
remains a distinct touch target. Edition hover targets are at least 24px high, and the mobile
account trigger is 44px.

Bound long active-filter labels within the search field. Preserve the remove button when text
truncates. Price bounds announce an inline error and prevent applying a reversed range. Clearing a
bound immediately restores the valid state.

Use the surface tokens for the Storybook canvas as well as the component demos. The literal light
background used for automated contrast checks follows the current canvas value. Components continue
to use semantic tokens.

The printing browser follows the same mobile type hierarchy and set symbols as search results.
Thumbnail corner radius scales down with the image so printed content stays visible. Geometry checks
found no row displacement between ready and loading at the tested sizes. The final review also
covered the printing browser and automated accessibility checks on representative result pages.
