# Changelog

## [1.24.9](https://github.com/JeremieDrazic/decksmith/compare/v1.24.8...v1.24.9) (2027-01-02)


### Performance Improvements

* **services:** the catalog total of /cards is stored by the sync ([#400](https://github.com/JeremieDrazic/decksmith/issues/400)) ([df04d93](https://github.com/JeremieDrazic/decksmith/commit/df04d930ba5f711becd84ace0c3b3f116cab56b5))

## [1.24.8](https://github.com/JeremieDrazic/decksmith/compare/v1.24.7...v1.24.8) (2027-01-02)


### Performance Improvements

* **db:** the database connections stay open between requests ([#394](https://github.com/JeremieDrazic/decksmith/issues/394)) ([1a9fd57](https://github.com/JeremieDrazic/decksmith/commit/1a9fd5771b0fc982ac5653e2d5599b84ea1a27fb))
* **services:** the edition list reads one stored result ([#392](https://github.com/JeremieDrazic/decksmith/issues/392)) ([d0534cb](https://github.com/JeremieDrazic/decksmith/commit/d0534cba1548dcf690f2e1eb8583cb3b245cda90))

## [1.24.7](https://github.com/JeremieDrazic/decksmith/compare/v1.24.6...v1.24.7) (2027-01-02)


### Performance Improvements

* **services:** a filtered search starts from the cards that match ([#390](https://github.com/JeremieDrazic/decksmith/issues/390)) ([c56e096](https://github.com/JeremieDrazic/decksmith/commit/c56e09686a422d2eeb97c2455b2c5c2f2c1fa93c))

## [1.24.6](https://github.com/JeremieDrazic/decksmith/compare/v1.24.5...v1.24.6) (2027-01-02)


### Bug Fixes

* **deploy:** a deploy no longer cuts the API or the web app ([#389](https://github.com/JeremieDrazic/decksmith/issues/389)) ([74c018c](https://github.com/JeremieDrazic/decksmith/commit/74c018cb6c051fb36cf7688e1a3b1ef4accc372e))

## [1.24.5](https://github.com/JeremieDrazic/decksmith/compare/v1.24.4...v1.24.5) (2027-01-02)


### Bug Fixes

* **deploy:** the web server asks its own API who is signed in ([#387](https://github.com/JeremieDrazic/decksmith/issues/387)) ([b36330e](https://github.com/JeremieDrazic/decksmith/commit/b36330e5fd981b9420edee96f38d3468f085cc2c))

## [1.24.4](https://github.com/JeremieDrazic/decksmith/compare/v1.24.3...v1.24.4) (2027-01-02)


### Performance Improvements

* **services:** the edition and keyword lists are precomputed by the sync ([#385](https://github.com/JeremieDrazic/decksmith/issues/385)) ([0388fb0](https://github.com/JeremieDrazic/decksmith/commit/0388fb00478f3a13ea52e5775e482e52676e64b3))

## [1.24.3](https://github.com/JeremieDrazic/decksmith/compare/v1.24.2...v1.24.3) (2027-01-02)


### Bug Fixes

* **services:** several print-level filters match one print that meets them all ([#382](https://github.com/JeremieDrazic/decksmith/issues/382)) ([256780c](https://github.com/JeremieDrazic/decksmith/commit/256780cd43f5cacc50f2c2b7ea19ce4cf1c234b4))

## [1.24.2](https://github.com/JeremieDrazic/decksmith/compare/v1.24.1...v1.24.2) (2027-01-01)


### Bug Fixes

* **services:** a search shows the print that matches its edition, rarity and finish filters ([#380](https://github.com/JeremieDrazic/decksmith/issues/380)) ([ba9acdc](https://github.com/JeremieDrazic/decksmith/commit/ba9acdca524b4f6e3f8b5754169a9ae09a597e86))

## [1.24.1](https://github.com/JeremieDrazic/decksmith/compare/v1.24.0...v1.24.1) (2027-01-01)


### Bug Fixes

* **web-ui:** the rows of a searchable popup are placed once, not twice ([#378](https://github.com/JeremieDrazic/decksmith/issues/378)) ([3ef0ce9](https://github.com/JeremieDrazic/decksmith/commit/3ef0ce969c4863342673af9911134a8d03e88a8d))

## [1.24.0](https://github.com/JeremieDrazic/decksmith/compare/v1.23.1...v1.24.0) (2027-01-01)


### Features

* **web:** edition symbols in the picker and in the filter chips ([#375](https://github.com/JeremieDrazic/decksmith/issues/375)) ([28f23f4](https://github.com/JeremieDrazic/decksmith/commit/28f23f4a78439052034c47a141c7b1b780b00de4))

## [1.23.1](https://github.com/JeremieDrazic/decksmith/compare/v1.23.0...v1.23.1) (2027-01-01)


### Bug Fixes

* **query:** a set symbol that failed is not asked again on each mount ([#373](https://github.com/JeremieDrazic/decksmith/issues/373)) ([90bd3be](https://github.com/JeremieDrazic/decksmith/commit/90bd3be4293083bcf383652e1273b160a773b795))

## [1.23.0](https://github.com/JeremieDrazic/decksmith/compare/v1.22.0...v1.23.0) (2027-01-01)


### Features

* **web-ui:** SetSymbol has a pending state ([#371](https://github.com/JeremieDrazic/decksmith/issues/371)) ([295873a](https://github.com/JeremieDrazic/decksmith/commit/295873abb1bb344c2c4bc65eaa94ce688c8ba647))

## [1.22.0](https://github.com/JeremieDrazic/decksmith/compare/v1.21.0...v1.22.0) (2027-01-01)


### Features

* **api:** a set symbol is served as path data, not as an SVG file ([#368](https://github.com/JeremieDrazic/decksmith/issues/368)) ([dd491d5](https://github.com/JeremieDrazic/decksmith/commit/dd491d58da34ef0ebadbc2e7403c981cdaee8dc4))

## [1.21.0](https://github.com/JeremieDrazic/decksmith/compare/v1.20.11...v1.21.0) (2027-01-01)


### Features

* **services:** read the symbol of one set, with its version ([#365](https://github.com/JeremieDrazic/decksmith/issues/365)) ([16412ce](https://github.com/JeremieDrazic/decksmith/commit/16412ce25a85dff738d2ccb1e3bd074e3c127af1))

## [1.20.11](https://github.com/JeremieDrazic/decksmith/compare/v1.20.10...v1.20.11) (2027-01-01)


### Bug Fixes

* **api:** the reference lists are revalidated, not cached for an hour ([#362](https://github.com/JeremieDrazic/decksmith/issues/362)) ([518b03f](https://github.com/JeremieDrazic/decksmith/commit/518b03f939e355b28a2adb6836cb01335b043758))

## [1.20.10](https://github.com/JeremieDrazic/decksmith/compare/v1.20.9...v1.20.10) (2027-01-01)


### Performance Improvements

* **web:** the search bar of /cards is a shell, its quick filters read the URL ([#356](https://github.com/JeremieDrazic/decksmith/issues/356)) ([57c85ff](https://github.com/JeremieDrazic/decksmith/commit/57c85ff2e7f120658ed980d1d925d01ab4c593c1))

## [1.20.9](https://github.com/JeremieDrazic/decksmith/compare/v1.20.8...v1.20.9) (2027-01-01)


### Performance Improvements

* **web:** a connected filter drawer for /cards ([#353](https://github.com/JeremieDrazic/decksmith/issues/353)) ([96dba57](https://github.com/JeremieDrazic/decksmith/commit/96dba57693c977950e4d7ceb184d4828dd6a62a9))

## [1.20.8](https://github.com/JeremieDrazic/decksmith/compare/v1.20.7...v1.20.8) (2027-01-01)


### Performance Improvements

* **web:** the active-filter chips of /cards read the URL themselves ([#350](https://github.com/JeremieDrazic/decksmith/issues/350)) ([bce1592](https://github.com/JeremieDrazic/decksmith/commit/bce159238b8309d23bffbb3c51f71eb9ba4e3c69))

## [1.20.7](https://github.com/JeremieDrazic/decksmith/compare/v1.20.6...v1.20.7) (2027-01-01)


### Performance Improvements

* **web:** the colours popover of the search bar is its own component ([#345](https://github.com/JeremieDrazic/decksmith/issues/345)) ([6e433e6](https://github.com/JeremieDrazic/decksmith/commit/6e433e64f31c06d84ebd505d78dbfe2fdc98e557))

## [1.20.6](https://github.com/JeremieDrazic/decksmith/compare/v1.20.5...v1.20.6) (2026-12-31)


### Performance Improvements

* **web:** compile components with the React Compiler (ADR-0037) ([#342](https://github.com/JeremieDrazic/decksmith/issues/342)) ([a185be6](https://github.com/JeremieDrazic/decksmith/commit/a185be6e31e4bcdc9540312c597363dd5d0f0052))

## [1.20.5](https://github.com/JeremieDrazic/decksmith/compare/v1.20.4...v1.20.5) (2026-12-31)


### Performance Improvements

* **web:** one EUR formatter per locale, and the filter drawer as a section ([#339](https://github.com/JeremieDrazic/decksmith/issues/339)) ([35bed54](https://github.com/JeremieDrazic/decksmith/commit/35bed5477f8ea12c65d18b366381572d7fd05f00))

## [1.20.4](https://github.com/JeremieDrazic/decksmith/compare/v1.20.3...v1.20.4) (2026-12-31)


### Performance Improvements

* **web:** the sections of /cards render only for their own change ([#336](https://github.com/JeremieDrazic/decksmith/issues/336)) ([22c5f4a](https://github.com/JeremieDrazic/decksmith/commit/22c5f4a7a2a9b61f163e6b2d433ba2b6fb87e18f))

## [1.20.3](https://github.com/JeremieDrazic/decksmith/compare/v1.20.2...v1.20.3) (2026-12-31)


### Performance Improvements

* **web:** a filter sends back only what it changes, so the others skip the render ([#334](https://github.com/JeremieDrazic/decksmith/issues/334)) ([9b88bc1](https://github.com/JeremieDrazic/decksmith/commit/9b88bc1b928b1c9f95bdebd71c55b5bc2b1ce098))

## [1.20.2](https://github.com/JeremieDrazic/decksmith/compare/v1.20.1...v1.20.2) (2026-12-31)


### Performance Improvements

* **web:** a filter change on /cards re-renders half as much, and the re-render rules ([#332](https://github.com/JeremieDrazic/decksmith/issues/332)) ([c65cec3](https://github.com/JeremieDrazic/decksmith/commit/c65cec35b2186eae53b7b8533032720a535e5ed0))

## [1.20.1](https://github.com/JeremieDrazic/decksmith/compare/v1.20.0...v1.20.1) (2026-12-30)


### Performance Improvements

* **web:** the auth guard reuses a checked user for a minute ([#329](https://github.com/JeremieDrazic/decksmith/issues/329)) ([9b86f2e](https://github.com/JeremieDrazic/decksmith/commit/9b86f2e46b772cc811c82d8ef48db4b94d7681ca))

## [1.20.0](https://github.com/JeremieDrazic/decksmith/compare/v1.19.0...v1.20.0) (2026-12-30)


### Features

* **web-ui:** group headings and a quiet detail in the searchable option lists ([#326](https://github.com/JeremieDrazic/decksmith/issues/326)) ([ccb854a](https://github.com/JeremieDrazic/decksmith/commit/ccb854ab1fa4bb5f8a59d879cd310ca2dc9fbee6))

## [1.19.0](https://github.com/JeremieDrazic/decksmith/compare/v1.18.0...v1.19.0) (2026-12-30)


### Features

* **web-ui:** SetSymbol draws an edition symbol from path data (ADR-0036) ([#323](https://github.com/JeremieDrazic/decksmith/issues/323)) ([32a10b6](https://github.com/JeremieDrazic/decksmith/commit/32a10b654ee44d0e4496c5a0df8d7726a5fda4d0))

## [1.18.0](https://github.com/JeremieDrazic/decksmith/compare/v1.17.0...v1.18.0) (2026-12-30)


### Features

* **services:** listCardSets reads the sets table (ADR-0036) ([#318](https://github.com/JeremieDrazic/decksmith/issues/318)) ([8588fa5](https://github.com/JeremieDrazic/decksmith/commit/8588fa53ac6359058ccf4ebb85746277f226cb09))


### Bug Fixes

* **web-ui:** Field inline, so the theme field stops squeezing the language select ([#320](https://github.com/JeremieDrazic/decksmith/issues/320)) ([42124d6](https://github.com/JeremieDrazic/decksmith/commit/42124d6d618d9e86ee2a3ed4fe0610855962f5c9))

## [1.17.0](https://github.com/JeremieDrazic/decksmith/compare/v1.16.2...v1.17.0) (2026-12-30)


### Features

* **worker:** plan and write the sets rows (ADR-0036) ([#315](https://github.com/JeremieDrazic/decksmith/issues/315)) ([23caef1](https://github.com/JeremieDrazic/decksmith/commit/23caef1ffd74a90aa625fae527b8d4194407b64c))

## [1.16.2](https://github.com/JeremieDrazic/decksmith/compare/v1.16.1...v1.16.2) (2026-12-30)


### Bug Fixes

* **web:** one React copy in the SSR server (trace react, do not inline it) ([#313](https://github.com/JeremieDrazic/decksmith/issues/313)) ([c2fd9f8](https://github.com/JeremieDrazic/decksmith/commit/c2fd9f8c482be41f34c9000af323db69f674fd3f))

## [1.16.1](https://github.com/JeremieDrazic/decksmith/compare/v1.16.0...v1.16.1) (2026-12-30)


### Bug Fixes

* **docs:** link the e2e README by URL, outside the VitePress site ([#311](https://github.com/JeremieDrazic/decksmith/issues/311)) ([f798ace](https://github.com/JeremieDrazic/decksmith/commit/f798ace7aac3e84344c20c2397f2e22944be51ed))

## [1.16.0](https://github.com/JeremieDrazic/decksmith/compare/v1.15.0...v1.16.0) (2026-12-30)


### Features

* **api:** add GET /api/v1/cards/sets for the set/edition filter ([#201](https://github.com/JeremieDrazic/decksmith/issues/201)) ([43d5ab0](https://github.com/JeremieDrazic/decksmith/commit/43d5ab04596e772bbb4cd5821a5c608adde63dd4))
* **api:** card search takes several formats ([#274](https://github.com/JeremieDrazic/decksmith/issues/274)) ([cf2df92](https://github.com/JeremieDrazic/decksmith/commit/cf2df925f51f37443fce230282c0058ed72e67d6))
* **api:** card-type terms combine per cardTypeOp ([#279](https://github.com/JeremieDrazic/decksmith/issues/279)) ([0311294](https://github.com/JeremieDrazic/decksmith/commit/031129496e73dd76d9722d1b17244ba20f4ea068))
* **cards:** a filter chip names how its values combine, Keyword (all) ([#303](https://github.com/JeremieDrazic/decksmith/issues/303)) ([dad50ba](https://github.com/JeremieDrazic/decksmith/commit/dad50ba7f56ce17dc8143fd776b2a4f2f0c49dbb))
* **cards:** active filters as Criterion: Value chips that edit in place ([#229](https://github.com/JeremieDrazic/decksmith/issues/229)) ([#292](https://github.com/JeremieDrazic/decksmith/issues/292)) ([d910eb7](https://github.com/JeremieDrazic/decksmith/commit/d910eb72aad1cea6fbf8b98d186b74522cee8e29))
* **cards:** card-type operator in the field's label row ([#281](https://github.com/JeremieDrazic/decksmith/issues/281)) ([98f46ed](https://github.com/JeremieDrazic/decksmith/commit/98f46ed6503c6bb78ace0fe7ef79b93c69300920))
* **cards:** displayed-print projection on card search results ([#173](https://github.com/JeremieDrazic/decksmith/issues/173)) ([36ec70b](https://github.com/JeremieDrazic/decksmith/commit/36ec70b42291208a2f7be741af167bcb339398a6))
* **cards:** edition and keyword sub-pages render the picker inline ([#248](https://github.com/JeremieDrazic/decksmith/issues/248)) ([9449fd0](https://github.com/JeremieDrazic/decksmith/commit/9449fd0f5fcff620c62a99b3a533545a11de9416))
* **cards:** evergreen keywords as chips under the field, operator always usable ([#261](https://github.com/JeremieDrazic/decksmith/issues/261)) ([a59b571](https://github.com/JeremieDrazic/decksmith/commit/a59b571412f1882edf82fdd1193b0ba979be1b37))
* **cards:** finish is a multiple choice ([#273](https://github.com/JeremieDrazic/decksmith/issues/273)) ([ff37198](https://github.com/JeremieDrazic/decksmith/commit/ff37198f4743ea03a3070f1c14e02ffe74613bc3))
* **cards:** format filter on the search-location rule ([#249](https://github.com/JeremieDrazic/decksmith/issues/249)) ([b75de15](https://github.com/JeremieDrazic/decksmith/commit/b75de155c549c2fe4c255034704acefbcdd1b207))
* **cards:** format is a multiple choice ([#277](https://github.com/JeremieDrazic/decksmith/issues/277)) ([cfdb7a6](https://github.com/JeremieDrazic/decksmith/commit/cfdb7a69408e330f87911e650a49b1925d25d536))
* **cards:** keyword filter API — GIN index, search support, /cards/keywords ([#227](https://github.com/JeremieDrazic/decksmith/issues/227)) ([d05e511](https://github.com/JeremieDrazic/decksmith/commit/d05e51124135baa59e81da5986dc4a63b62f20eb))
* **cards:** keyword filter UI — multi-select picker, any/all operator ([#228](https://github.com/JeremieDrazic/decksmith/issues/228)) ([2e059f3](https://github.com/JeremieDrazic/decksmith/commit/2e059f38ed90d48a769b4cd464d23198ab771bec))
* **cards:** keyword operator in the field's label row ([#271](https://github.com/JeremieDrazic/decksmith/issues/271)) ([32ab04d](https://github.com/JeremieDrazic/decksmith/commit/32ab04d252c46b18833253f55305dde3673ec503))
* **cards:** keyword picker v2, operator in the popup and evergreen first ([#258](https://github.com/JeremieDrazic/decksmith/issues/258)) ([0a57a2f](https://github.com/JeremieDrazic/decksmith/commit/0a57a2f3bddbd7f05f3b988aee7422d1f1dc413e))
* **cards:** open the edition filter as a mobile sheet sub-page ([#244](https://github.com/JeremieDrazic/decksmith/issues/244)) ([03e8699](https://github.com/JeremieDrazic/decksmith/commit/03e8699b7931cb6d6874e806d8f1c87d197dd85c))
* **cards:** open the format filter as a mobile sheet sub-page ([#243](https://github.com/JeremieDrazic/decksmith/issues/243)) ([3a97918](https://github.com/JeremieDrazic/decksmith/commit/3a97918bbbfb2013af70edf1b7f95b5b917618d5))
* **cards:** open the keyword filter as a mobile sheet sub-page ([#245](https://github.com/JeremieDrazic/decksmith/issues/245)) ([821d194](https://github.com/JeremieDrazic/decksmith/commit/821d194b2dc76e4469d396c08e4afa79b881058a))
* **cards:** rarity is a multiple choice ([#272](https://github.com/JeremieDrazic/decksmith/issues/272)) ([676466b](https://github.com/JeremieDrazic/decksmith/commit/676466ba71b8f26937b378d7594191cdfd880311))
* **cards:** the active filter chips on a phone, one row scrolling sideways ([#304](https://github.com/JeremieDrazic/decksmith/issues/304)) ([85c2ad9](https://github.com/JeremieDrazic/decksmith/commit/85c2ad914f8ae6e063611acfa7770be9a2a60361))
* **db:** the sets reference table (ADR-0036) ([#306](https://github.com/JeremieDrazic/decksmith/issues/306)) ([f891c08](https://github.com/JeremieDrazic/decksmith/commit/f891c08e0ac58c525b703d5ef2d45d4aff421fec))
* **design:** establish card browser reference and reusable UI patterns ([#163](https://github.com/JeremieDrazic/decksmith/issues/163)) ([a021605](https://github.com/JeremieDrazic/decksmith/commit/a0216055246ac9c8ad0815930f54df8cd41c72be))
* **scryfall:** getSets and fetchSetIcon, the /sets client (ADR-0036) ([#308](https://github.com/JeremieDrazic/decksmith/issues/308)) ([9f06cb0](https://github.com/JeremieDrazic/decksmith/commit/9f06cb066e54590e146ce37a6508e935a88b8fd8))
* **scryfall:** parseSetIcon, a set icon as data (ADR-0036) ([#307](https://github.com/JeremieDrazic/decksmith/issues/307)) ([45c50db](https://github.com/JeremieDrazic/decksmith/commit/45c50dbdf9ce002650c657ed2356d839a783a129))
* **web-ui:** a sheet sub-page's list scrolls in its own well ([#270](https://github.com/JeremieDrazic/decksmith/issues/270)) ([adbc37b](https://github.com/JeremieDrazic/decksmith/commit/adbc37b614cf7b7c1d6362f0c69b52efd697c67a))
* **web-ui:** add a touch target modifier to Button, IconButton, Toggle ([#224](https://github.com/JeremieDrazic/decksmith/issues/224)) ([85795b9](https://github.com/JeremieDrazic/decksmith/commit/85795b9cc2daa62bcc152e265088e6bb518d436c))
* **web-ui:** add Badge value and count variants, drop /cards overrides ([#223](https://github.com/JeremieDrazic/decksmith/issues/223)) ([b8f60f1](https://github.com/JeremieDrazic/decksmith/commit/b8f60f10817db427907f118d857284486808d892))
* **web-ui:** add SheetStack for mobile sheet sub-page navigation ([#241](https://github.com/JeremieDrazic/decksmith/issues/241)) ([1f93745](https://github.com/JeremieDrazic/decksmith/commit/1f937452ea9b25019e65fc0cd54c618588a15ea8))
* **web-ui:** Chip, the value chip inside a field ([#213](https://github.com/JeremieDrazic/decksmith/issues/213)) ([#289](https://github.com/JeremieDrazic/decksmith/issues/289)) ([7a2cfe3](https://github.com/JeremieDrazic/decksmith/commit/7a2cfe3b43dd412076dfff80a7f021dda996de18))
* **web-ui:** compact drawer bars for scrolling panels ([#286](https://github.com/JeremieDrazic/decksmith/issues/286)) ([d569694](https://github.com/JeremieDrazic/decksmith/commit/d569694a859fde382574d4d99cabc21d08d8a5bd))
* **web-ui:** FilterChip manaTone, a colour filter outlined in its mana colour ([#298](https://github.com/JeremieDrazic/decksmith/issues/298)) ([6aa361e](https://github.com/JeremieDrazic/decksmith/commit/6aa361eccb40c8176cd655936d15e5cde1f6c3c8))
* **web-ui:** FilterChip on the exploration anatomy, with its own editor ([#229](https://github.com/JeremieDrazic/decksmith/issues/229)) ([#294](https://github.com/JeremieDrazic/decksmith/issues/294)) ([e62f28f](https://github.com/JeremieDrazic/decksmith/commit/e62f28f96580d2ae49cafcb1684f70ca8cb667b2))
* **web-ui:** FilterChip, one active filter read as Criterion: Value ([#229](https://github.com/JeremieDrazic/decksmith/issues/229)) ([#291](https://github.com/JeremieDrazic/decksmith/issues/291)) ([0f1430d](https://github.com/JeremieDrazic/decksmith/commit/0f1430d2b1b5e21da7eda3dd8b37e03b46386a49))
* **web-ui:** foil-catch highlight for floating list options ([#288](https://github.com/JeremieDrazic/decksmith/issues/288)) ([e0edddb](https://github.com/JeremieDrazic/decksmith/commit/e0edddb91992a3ed448c6591e4f96d72a43ae31a))
* **web-ui:** growable InputGroup, both chip fields on Chip ([#213](https://github.com/JeremieDrazic/decksmith/issues/213)) ([#290](https://github.com/JeremieDrazic/decksmith/issues/290)) ([151ca0b](https://github.com/JeremieDrazic/decksmith/commit/151ca0b97e18db5b408f0848555ae69a35bd8001))
* **web-ui:** mobile filter fields show their selection ([#267](https://github.com/JeremieDrazic/decksmith/issues/267)) ([3ae990b](https://github.com/JeremieDrazic/decksmith/commit/3ae990b9f0fc48646ea3539066bb1a10d80f9a9c))
* **web-ui:** multi-select chips in the trigger ([#255](https://github.com/JeremieDrazic/decksmith/issues/255)) ([b778188](https://github.com/JeremieDrazic/decksmith/commit/b7781885456e6a673ab2be396bfe07676ae1d724))
* **web-ui:** multi-select options show a trailing check, not a checkbox ([#253](https://github.com/JeremieDrazic/decksmith/issues/253)) ([1d54e0b](https://github.com/JeremieDrazic/decksmith/commit/1d54e0b76f364447f0bb0e7a1069d205828b786c))
* **web-ui:** searchable popup header and suggested option group ([#257](https://github.com/JeremieDrazic/decksmith/issues/257)) ([319c8d4](https://github.com/JeremieDrazic/decksmith/commit/319c8d48aff987762a32760786ba2dffed5127f8))
* **web-ui:** SearchableMultiSelect with its search inside the popup ([#247](https://github.com/JeremieDrazic/decksmith/issues/247)) ([331cc6d](https://github.com/JeremieDrazic/decksmith/commit/331cc6d295d1ba3e895d2085dbfb3b7d65760221))
* **web-ui:** SearchableSelect with its search inside the popup ([#246](https://github.com/JeremieDrazic/decksmith/issues/246)) ([5554cb2](https://github.com/JeremieDrazic/decksmith/commit/5554cb272498045b2f98a4543a7605e9029bcad5))
* **web-ui:** SegmentedControl ([#254](https://github.com/JeremieDrazic/decksmith/issues/254)) ([cb5a953](https://github.com/JeremieDrazic/decksmith/commit/cb5a953335081fbfa1eefd12b6f0eef053c7e409))
* **web-ui:** sheet sub-page header, breadcrumb and pinned toolbar ([#265](https://github.com/JeremieDrazic/decksmith/issues/265)) ([c3bf162](https://github.com/JeremieDrazic/decksmith/commit/c3bf16251aa17d731908d768472c17967f45e006))
* **web-ui:** SheetStack portaled pages + SheetStackRow ([#242](https://github.com/JeremieDrazic/decksmith/issues/242)) ([4a9eaf0](https://github.com/JeremieDrazic/decksmith/commit/4a9eaf064f2efd3c896fbdbbc9cd89df0636e51d))
* **web-ui:** SuggestionChips, one-click suggestions under a field ([#260](https://github.com/JeremieDrazic/decksmith/issues/260)) ([586f825](https://github.com/JeremieDrazic/decksmith/commit/586f8256d17aa9874053070955ba6d16ed0292b5))
* **web-ui:** tighter drawer bars (8px above and below) ([#287](https://github.com/JeremieDrazic/decksmith/issues/287)) ([3bea3c9](https://github.com/JeremieDrazic/decksmith/commit/3bea3c9d30a690737ed53dd2912379e048a40728))
* **web-ui:** ToggleGroup fill with a sliding indicator; keyword operator on it ([#264](https://github.com/JeremieDrazic/decksmith/issues/264)) ([1ff84df](https://github.com/JeremieDrazic/decksmith/commit/1ff84dfd03a27ac512dbe27478aa1d7221e324e2))
* **web-ui:** value chips and suggestions match the reviewed exploration ([#229](https://github.com/JeremieDrazic/decksmith/issues/229)) ([#293](https://github.com/JeremieDrazic/decksmith/issues/293)) ([200fa25](https://github.com/JeremieDrazic/decksmith/commit/200fa25d69817bec3a81455b07012ea41363b099))
* **web-ui:** wire Field error association on Base UI's Field primitive ([#143](https://github.com/JeremieDrazic/decksmith/issues/143)) ([#166](https://github.com/JeremieDrazic/decksmith/issues/166)) ([be567f7](https://github.com/JeremieDrazic/decksmith/commit/be567f7f5ca3b58dcdb6069a04156207bf88d702))
* **web:** add the card-type filter to /cards ([#209](https://github.com/JeremieDrazic/decksmith/issues/209)) ([cdbc7d9](https://github.com/JeremieDrazic/decksmith/commit/cdbc7d9b31529d6510c9af9ae2211dcbe679e536))
* **web:** add the colour-identity filter to /cards ([#206](https://github.com/JeremieDrazic/decksmith/issues/206)) ([40912bf](https://github.com/JeremieDrazic/decksmith/commit/40912bfe06af9649a2201d1203a3a5a9ebcab744))
* **web:** add the finish filter to /cards ([#205](https://github.com/JeremieDrazic/decksmith/issues/205)) ([5ff4c82](https://github.com/JeremieDrazic/decksmith/commit/5ff4c82f33364aa394b33223d2eaf29fbf3e3094))
* **web:** add the format-legality filter to /cards ([#199](https://github.com/JeremieDrazic/decksmith/issues/199)) ([ed1c652](https://github.com/JeremieDrazic/decksmith/commit/ed1c6529194dc3be3bd6c58eee4b63012756ca7b))
* **web:** add the mana-value (CMC) filter to /cards ([#198](https://github.com/JeremieDrazic/decksmith/issues/198)) ([3e79e29](https://github.com/JeremieDrazic/decksmith/commit/3e79e29296d203ab7de1ce3f15c7eeb3fa23e309))
* **web:** add the oracle-text filter to /cards ([#210](https://github.com/JeremieDrazic/decksmith/issues/210)) ([6380685](https://github.com/JeremieDrazic/decksmith/commit/6380685ffa7af86ab71de75e18333bd483062bb9))
* **web:** add the set/edition filter to /cards ([#202](https://github.com/JeremieDrazic/decksmith/issues/202)) ([eca1c7c](https://github.com/JeremieDrazic/decksmith/commit/eca1c7cdea7eb1f9220e8c233372c2717bf3b22a))
* **web:** announce the /cards page position in the results status ([#185](https://github.com/JeremieDrazic/decksmith/issues/185)) ([c5a8c10](https://github.com/JeremieDrazic/decksmith/commit/c5a8c1057ea256b372386b440b065bf5bcf3a3d3))
* **web:** announce the rarity Select's value to screen readers ([#182](https://github.com/JeremieDrazic/decksmith/issues/182)) ([8cd8375](https://github.com/JeremieDrazic/decksmith/commit/8cd83759c6331371bff0eac82d1cdf6f7bee4311))
* **web:** carry the filter triggers' active count in their accessible name ([#183](https://github.com/JeremieDrazic/decksmith/issues/183)) ([a5883ce](https://github.com/JeremieDrazic/decksmith/commit/a5883ce9fa8d6223dd5c06d46ab4921be2d98833))
* **web:** keep focus on the /cards search field after clearing ([#187](https://github.com/JeremieDrazic/decksmith/issues/187)) ([de0845d](https://github.com/JeremieDrazic/decksmith/commit/de0845d693b464e2b02e874f49879017f97b7207))
* **web:** make the /cards edition filter multi-select ([#212](https://github.com/JeremieDrazic/decksmith/issues/212)) ([4512d98](https://github.com/JeremieDrazic/decksmith/commit/4512d986e0107a0aebbcaf02021fd3686a589b35))
* **web:** make the /cards oracle filter a single free-text input ([#215](https://github.com/JeremieDrazic/decksmith/issues/215)) ([b8a7db6](https://github.com/JeremieDrazic/decksmith/commit/b8a7db6f6f4d196866193a555d1d15f88e398fd8))
* **web:** make the /cards search a role="search" landmark ([#181](https://github.com/JeremieDrazic/decksmith/issues/181)) ([5c54a01](https://github.com/JeremieDrazic/decksmith/commit/5c54a011dc8b9064b4c51b903c5cb03d1c243ebb))
* **web:** make the stale /cards grid inert during a refetch ([#186](https://github.com/JeremieDrazic/decksmith/issues/186)) ([e87711f](https://github.com/JeremieDrazic/decksmith/commit/e87711fc79292426c18542213ca49e022e3af535))
* **web:** production /cards browse page (Build a deck step 1) ([#172](https://github.com/JeremieDrazic/decksmith/issues/172)) ([f4670c2](https://github.com/JeremieDrazic/decksmith/commit/f4670c274ee5c6dd2b71d65a04952c7c9c0d4097))
* **web:** wire TanStack Query into the router context for SSR (ADR-0035) ([#171](https://github.com/JeremieDrazic/decksmith/issues/171)) ([ef7986e](https://github.com/JeremieDrazic/decksmith/commit/ef7986ece2c910eeeb16c09646898caeba220e18))


### Bug Fixes

* **a11y:** ToggleGroup is a group, and toggle fields are named by their legend ([#302](https://github.com/JeremieDrazic/decksmith/issues/302)) ([b6061e5](https://github.com/JeremieDrazic/decksmith/commit/b6061e5a42bb99c70a94ec455013b4711a30ac19))
* **cards:** keyword any/all operator above the search on the phone sub-page ([#251](https://github.com/JeremieDrazic/decksmith/issues/251)) ([678b6f5](https://github.com/JeremieDrazic/decksmith/commit/678b6f56aee3d705466c0685a236e1cd0073cb4c))
* **cards:** the search clear button no longer grows the bar when typing ([#296](https://github.com/JeremieDrazic/decksmith/issues/296)) ([4ec951d](https://github.com/JeremieDrazic/decksmith/commit/4ec951d3baa8c47a0ae35933ac0bdcd536d8609d))
* **ci:** pin the Supabase CLI version in the e2e job ([#184](https://github.com/JeremieDrazic/decksmith/issues/184)) ([5c76df3](https://github.com/JeremieDrazic/decksmith/commit/5c76df347631a8e9530108f10b5c3bece98b1611))
* **e2e:** seed enough cards per tested keyword to clear the vocabulary floor ([#235](https://github.com/JeremieDrazic/decksmith/issues/235)) ([39aa042](https://github.com/JeremieDrazic/decksmith/commit/39aa04296b6f1502a0baa3f44c60c53f5e074675))
* **services:** keep only keywords on 5+ cards in the browse vocabulary ([#231](https://github.com/JeremieDrazic/decksmith/issues/231)) ([4079001](https://github.com/JeremieDrazic/decksmith/commit/4079001da07cef3c7f90fe79f4eb369bab428168))
* **shell:** the content keeps a 20px gutter on its right edge too ([#299](https://github.com/JeremieDrazic/decksmith/issues/299)) ([f2690c4](https://github.com/JeremieDrazic/decksmith/commit/f2690c4fd713cef8c27283a3c3ece4539bed1649))
* **tooling:** build packages before the type-aware lint ([#179](https://github.com/JeremieDrazic/decksmith/issues/179)) ([bb69891](https://github.com/JeremieDrazic/decksmith/commit/bb69891c92c7e74938e5c2c0192c35adcfc47925))
* **web-ui:** a drawer's body contains its absolute descendants ([#276](https://github.com/JeremieDrazic/decksmith/issues/276)) ([6617a31](https://github.com/JeremieDrazic/decksmith/commit/6617a312d3b7ae08accf3c7cbc0f4ef79111ae38))
* **web-ui:** a mana pip keeps its glyph size inside a button ([#297](https://github.com/JeremieDrazic/decksmith/issues/297)) ([12f016e](https://github.com/JeremieDrazic/decksmith/commit/12f016e7e8c1cb1bc7baf46544a86e25854b2742))
* **web-ui:** an invalid field control keeps a visible focus ring ([#300](https://github.com/JeremieDrazic/decksmith/issues/300)) ([e3ccaae](https://github.com/JeremieDrazic/decksmith/commit/e3ccaae38ad4d440e5350487638b9b16b2dce166))
* **web-ui:** anchor the Searchable* list to the whole field so it matches the trigger width ([#240](https://github.com/JeremieDrazic/decksmith/issues/240)) ([d1e1cd5](https://github.com/JeremieDrazic/decksmith/commit/d1e1cd5d30fff21cd494fbeeec427092bc93e9dd))
* **web-ui:** filter panel on the design system's labels and toggle borders ([#269](https://github.com/JeremieDrazic/decksmith/issues/269)) ([150e0c0](https://github.com/JeremieDrazic/decksmith/commit/150e0c047842aeefa86a423cc461061b6a57a3f1))
* **web-ui:** float the SearchableMultiSelect list instead of rendering it in-flow ([#234](https://github.com/JeremieDrazic/decksmith/issues/234)) ([79f775a](https://github.com/JeremieDrazic/decksmith/commit/79f775a248ece7070ae87aae6205630f09ab01ca))
* **web-ui:** float the SearchableSelect list instead of rendering it in-flow ([#238](https://github.com/JeremieDrazic/decksmith/issues/238)) ([39bfa9c](https://github.com/JeremieDrazic/decksmith/commit/39bfa9cec3796ddeeee4b4766c7aa58f65213611))
* **web-ui:** mobile filter sheet scroll, sideways and in sub-pages ([#263](https://github.com/JeremieDrazic/decksmith/issues/263)) ([a32ede3](https://github.com/JeremieDrazic/decksmith/commit/a32ede3b8fa7bcab0fe67551956880c84b78797e))
* **web-ui:** one text size per control size (SearchableMultiSelect drifted larger) ([#236](https://github.com/JeremieDrazic/decksmith/issues/236)) ([723863d](https://github.com/JeremieDrazic/decksmith/commit/723863ddd94338d0de309695af2d76b9f537864d))
* **web-ui:** put the Searchable* popup on rounded-surface like every other floating panel ([#239](https://github.com/JeremieDrazic/decksmith/issues/239)) ([745e1a9](https://github.com/JeremieDrazic/decksmith/commit/745e1a97299fac391f249f897c28a8152f526074))
* **web-ui:** selector chevrons follow the inline-icon scale ([#285](https://github.com/JeremieDrazic/decksmith/issues/285)) ([4f5cd97](https://github.com/JeremieDrazic/decksmith/commit/4f5cd972c789b783e1181243ab07a3d197cf4703))
* **web-ui:** stop the SearchableMultiSelect chevron wrapping to its own row ([#232](https://github.com/JeremieDrazic/decksmith/issues/232)) ([1793e98](https://github.com/JeremieDrazic/decksmith/commit/1793e98df8ad82e0073a7068a1e64b965cb83b74))
* **web-ui:** the fill indicator takes the pressed item's shape and border ([#278](https://github.com/JeremieDrazic/decksmith/issues/278)) ([590b06e](https://github.com/JeremieDrazic/decksmith/commit/590b06eb9af479d7a2b2ff140137fe59a77fe9ca))
* **web:** apply the /cards oracle filter live as you type ([#217](https://github.com/JeremieDrazic/decksmith/issues/217)) ([6863bd7](https://github.com/JeremieDrazic/decksmith/commit/6863bd7b54d8c39a752cfd6bd695176c577f8860))
* **web:** clamp out-of-range /cards page, name the filter "all" sentinel ([#225](https://github.com/JeremieDrazic/decksmith/issues/225)) ([be12b4a](https://github.com/JeremieDrazic/decksmith/commit/be12b4a2ec76387b19188fc971e664e0f65b62d8))
* **web:** keep /cards filter triggers at DS sizes, adapt chips down ([#218](https://github.com/JeremieDrazic/decksmith/issues/218)) ([e11515c](https://github.com/JeremieDrazic/decksmith/commit/e11515c08caa9cce8143e23f5798f8e97e93b546))
* **web:** keep focus off &lt;body&gt; when /cards filter chips group empties ([#221](https://github.com/JeremieDrazic/decksmith/issues/221)) ([e2c5fa6](https://github.com/JeremieDrazic/decksmith/commit/e2c5fa6ee2c018563b3e3fabc851b756aaada2ab))
* **web:** make /cards filter changes commit instantly (non-blocking loader) ([#219](https://github.com/JeremieDrazic/decksmith/issues/219)) ([89fa6d3](https://github.com/JeremieDrazic/decksmith/commit/89fa6d31d1b097f97849fb33f49c7e8aa38b66a2))
* **web:** smooth the /cards results transition and placeholder card images ([#230](https://github.com/JeremieDrazic/decksmith/issues/230)) ([0b1c345](https://github.com/JeremieDrazic/decksmith/commit/0b1c345968c99098dac6eb9f9224995d2157aef3))
* **web:** unify /cards filter control heights ([#214](https://github.com/JeremieDrazic/decksmith/issues/214)) ([eaec5f8](https://github.com/JeremieDrazic/decksmith/commit/eaec5f83a75f470227e4f205eff02b18010734bf))


### Performance Improvements

* **web:** load the first /cards image eagerly at high priority ([#189](https://github.com/JeremieDrazic/decksmith/issues/189)) ([9aa937c](https://github.com/JeremieDrazic/decksmith/commit/9aa937cea3f15435f311fe3b3773c0b5a4d8a6a1))
