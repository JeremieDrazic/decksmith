import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CaseSensitive,
  Gem,
  Shapes,
  LibraryBig,
  Copy,
  Layers,
  Coins,
  Check,
  ChevronLeft,
  ChevronRight,
  History,
  Palette,
  LayoutGrid,
  Grid3x3,
  List,
  Search,
  SlidersHorizontal,
  Table2,
  X,
  WifiOff,
} from 'lucide-react';

import {
  Button,
  Badge,
  ManaSymbol,
  Tag,
  Popover,
  PopoverContent,
  PopoverTrigger,
  PopoverTitle,
  PopoverClose,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerTitle,
  DrawerTrigger,
  Heading,
  IconButton,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Text,
  ToggleGroup,
  ToggleGroupItem,
  useMediaQuery,
  BREAKPOINTS,
} from '@decksmith/web-ui';

import { BrowserFilterControls } from './BrowserFilterControls';
import { CardDetail } from './CardDetail';
import { CardResults } from './CardResults';
import { filterPrototypeCards } from './filter-prototype-cards';
import { prototypeCards } from './prototype-cards';
import type {
  AuraStyle,
  BrowserFilters,
  BrowserState,
  BrowserView,
  PrototypeCard,
  SmokeStyle,
} from './card-browser.types';

const SORT_ICONS = {
  name: CaseSensitive,
  cmc: Gem,
  type: Shapes,
  set: LibraryBig,
  owned: Check,
  proxies: Copy,
  decks: Layers,
  price: Coins,
} satisfies Record<BrowserFilters['sort'], typeof Coins>;

const MANA_CHIP: Record<string, string> = {
  W: 'border-mtg-white/25 bg-mtg-white/15 text-text',
  U: 'border-mtg-blue/25 bg-mtg-blue/15 text-text',
  B: 'border-mtg-black-fg/25 bg-mtg-black/40 text-text',
  R: 'border-mtg-red/25 bg-mtg-red/15 text-text',
  G: 'border-mtg-green/25 bg-mtg-green/15 text-text',
  C: 'border-mtg-colorless/25 bg-mtg-colorless/15 text-text',
};

const DEFAULT_FILTERS: BrowserFilters = {
  query: '',
  colors: [],
  rarity: '',
  manaValue: '',
  manaOperator: 'eq',
  sort: 'name',
};
const SORTS = [
  'name',
  'cmc',
  'type',
  'set',
  'owned',
  'proxies',
  'decks',
  'price',
] as const satisfies readonly BrowserFilters['sort'][];
const VIEWS = [
  { value: 'gallery', icon: LayoutGrid },
  { value: 'compact', icon: Grid3x3 },
  { value: 'list', icon: List },
  { value: 'table', icon: Table2 },
] as const;

/** Storybook-only screen exploration. All data, filtering, retries and navigation remain local. */
export function CardBrowserPrototype({
  initialView = 'gallery',
  state = 'ready',
  detailState = 'ready',
  editionsState = 'ready',
  missingImages = false,
  auraStyle = 'panel',
  smokeStyle = 'incense',
}: {
  initialView?: BrowserView;
  state?: BrowserState;
  detailState?: BrowserState;
  editionsState?: BrowserState;
  missingImages?: boolean;
  auraStyle?: AuraStyle;
  smokeStyle?: SmokeStyle;
}) {
  const { t } = useTranslation('common');
  const [filters, updateFilters] = useState(DEFAULT_FILTERS);
  const [savedIds, setSavedIds] = useState<Set<string>>(() => new Set());
  const [page, setPage] = useState(1);
  const [descending, setDescending] = useState(false);
  const [recentOpen, setRecentOpen] = useState(false);
  const recentAnchor = useRef<HTMLDivElement>(null);
  const suppressRecentFocus = useRef(false);
  const pendingRecentFocus = useRef(false);
  const recentPanel = useRef<HTMLDivElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const [recent, setRecent] = useState(['Cultivate', 'Counterspell', 'Sol Ring']);
  function setFilters(next: BrowserFilters) {
    updateFilters(next);
    setPage(1);
  }
  function rememberSearch() {
    const query = filters.query.trim();
    if (query)
      setRecent((previous) => [query, ...previous.filter((value) => value !== query)].slice(0, 5));
  }
  const [view, setView] = useState(initialView);
  const [selected, setSelected] = useState<PrototypeCard | null>(null);
  const [recovered, setRecovered] = useState(false);
  const wide = useMediaQuery(BREAKPOINTS.md);
  const returnTarget = useRef<HTMLElement | null>(null);
  const scrollPosition = useRef(0);
  const activeTransition = useRef<ViewTransition | null>(null);
  const resultsToolbar = useRef<HTMLDivElement>(null);
  function toggleSaved(id: string) {
    setSavedIds((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  function changePage(next: number) {
    flushSync(() => setPage(next));
    resultsToolbar.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
  useEffect(
    () => () => {
      activeTransition.current?.skipTransition();
    },
    []
  );
  const source = missingImages
    ? prototypeCards.map((card) => ({
        ...card,
        imageUrl: null,
        artUrl: null,
        otherPrints: card.otherPrints.map((print) => ({ ...print, imageUrl: null })),
      }))
    : prototypeCards;
  const results =
    state === 'empty' && !recovered ? [] : filterPrototypeCards(source, filters, descending);
  const pageSize = 12;
  const pageCount = Math.max(1, Math.ceil(results.length / pageSize));
  const visibleResults = results.slice((page - 1) * pageSize, page * pageSize);
  const activeFilters =
    filters.colors.length +
    Number(Boolean(filters.rarity)) +
    Number(Boolean(filters.manaValue)) +
    Object.values(filters.criteria ?? {}).filter((value) => value.trim()).length;
  const priceRangeInvalid = Boolean(
    filters.criteria?.minimumPrice &&
    filters.criteria?.maximumPrice &&
    Number(filters.criteria.minimumPrice) > Number(filters.criteria.maximumPrice)
  );
  const error = state === 'error' && !recovered;
  const loading = state === 'loading';

  const unfiltered = { ...DEFAULT_FILTERS, query: filters.query, sort: filters.sort };
  const recoverFilters =
    results.length === 0 &&
    activeFilters > 0 &&
    filterPrototypeCards(source, unfiltered).length > 0;
  const onlyColor = activeFilters === 1 ? filters.colors.at(0) : undefined;
  const removeLabel = onlyColor
    ? t('cardBrowser.removeFilter', {
        filter: t(`cardBrowser.colors.${onlyColor}` as 'cardBrowser.colors.G'),
      })
    : t('cardBrowser.removeFilters');
  const Direction = descending ? ArrowDown : ArrowUp;
  const sortButtonContent = (
    <>
      <span>{t('cardBrowser.sortLabel')}</span>
      <Badge
        size={wide ? 'sm' : 'md'}
        className="ml-1 gap-1.5 border-0 bg-surface-raised px-2 font-body font-medium text-text [&_svg]:size-3"
      >
        {t(`cardBrowser.sorts.${filters.sort}`)}
        <Direction aria-hidden="true" />
      </Badge>
    </>
  );
  const directionControl = (
    <ToggleGroup
      aria-label={t('cardBrowser.sortDirection')}
      variant="ghost"
      className="h-11 w-full rounded-interactive border border-border-interactive bg-surface md:h-8"
      size={wide ? 'sm' : 'lg'}
      spacing={0}
      value={[descending ? 'desc' : 'asc']}
      onValueChange={([direction]) => {
        if (direction) {
          setDescending(direction === 'desc');
          setPage(1);
        }
      }}
    >
      <ToggleGroupItem
        value="asc"
        className="h-full flex-1 border-0 aria-pressed:bg-accent aria-pressed:text-on-accent"
      >
        <ArrowUp />
        {t('cardBrowser.ascending')}
      </ToggleGroupItem>
      <ToggleGroupItem
        value="desc"
        className="h-full flex-1 border-0 aria-pressed:bg-accent aria-pressed:text-on-accent"
      >
        <ArrowDown />
        {t('cardBrowser.descending')}
      </ToggleGroupItem>
    </ToggleGroup>
  );
  function changeSort(sort: BrowserFilters['sort']) {
    setFilters({ ...filters, sort });
    setDescending(sort === filters.sort ? !descending : false);
  }

  function changeCard(
    next: PrototypeCard | null,
    source: HTMLElement | null,
    target: () => HTMLElement | null
  ) {
    activeTransition.current?.skipTransition();
    const update = () => {
      source?.classList.remove('card-flight');
      flushSync(() => setSelected(next));
      target()?.classList.add('card-flight');
      if (next) window.scrollTo({ top: 0 });
      else {
        returnTarget.current?.focus({ preventScroll: true });
        window.scrollTo({ top: scrollPosition.current });
      }
    };
    if (
      !source ||
      typeof document.startViewTransition !== 'function' ||
      globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      update();
      target()?.classList.remove('card-flight');
      return;
    }
    source.classList.add('card-flight');
    const transition = document.startViewTransition(update);
    activeTransition.current = transition;
    // Skipped transitions still update the DOM (hidden tab, overlapping input, unsupported capture).
    void transition.ready.catch(() => null);
    const cleanup = () => {
      if (activeTransition.current !== transition) return;
      source.classList.remove('card-flight');
      target()?.classList.remove('card-flight');
      activeTransition.current = null;
    };
    void transition.finished.then(cleanup, cleanup);
  }

  function openCard(card: PrototypeCard) {
    const trigger = document.querySelector<HTMLElement>(
      `[data-card-id="${CSS.escape(card.oracleId)}"]`
    );
    returnTarget.current = trigger;
    scrollPosition.current = window.scrollY;
    changeCard(card, trigger?.querySelector('img') ?? null, () =>
      document.querySelector('[data-card-detail-image]')
    );
  }

  function backToResults() {
    changeCard(
      null,
      returnTarget.current?.querySelector('img')
        ? document.querySelector('[data-card-detail-image]')
        : null,
      () => returnTarget.current?.querySelector('img') ?? null
    );
  }

  const HistoryRoot = wide ? Popover : Drawer;
  const HistoryTrigger = wide ? PopoverTrigger : DrawerTrigger;
  const HistoryContent = wide ? PopoverContent : DrawerContent;
  const HistoryTitle = wide ? PopoverTitle : DrawerTitle;
  const filterPanel = (
    <Drawer side={wide ? 'right' : 'bottom'}>
      <DrawerTrigger
        render={
          <Button
            variant="secondary"
            startIcon={<SlidersHorizontal />}
            aria-label={t('cardBrowser.filters')}
            aria-description={
              activeFilters ? t('cardBrowser.activeFilters', { count: activeFilters }) : undefined
            }
            size="sm"
            className="relative min-h-11 min-w-11 shrink-0 px-3 md:min-h-0"
          />
        }
      >
        <span className={wide ? '' : 'sr-only'}>
          {t('cardBrowser.filters')}
          {activeFilters ? ` (${activeFilters})` : ''}
        </span>
        {!wide && activeFilters > 0 ? (
          <Badge
            size="sm"
            aria-hidden="true"
            className="pointer-events-none absolute -top-1 -right-1 size-4 justify-center border-0 bg-accent px-0 text-on-accent ring-2 ring-surface"
          >
            {activeFilters}
          </Badge>
        ) : null}
      </DrawerTrigger>
      <DrawerContent
        closeLabel={t('actions.close')}
        showCloseButton={false}
        className={wide ? undefined : 'px-5 pt-6 pb-4'}
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <DrawerTitle>{t('cardBrowser.filters')}</DrawerTitle>
          <Text role="status" size="xs" tone="muted" className="ml-auto pt-1">
            {results.length === 0
              ? t('cardBrowser.noResults')
              : t('cardBrowser.resultCount', { count: results.length })}
          </Text>
          {wide ? (
            <DrawerClose
              render={
                <IconButton
                  icon={<X />}
                  aria-label={t('cardBrowser.closeFilters')}
                  size={wide ? 'sm' : 'lg'}
                  className="min-h-11 min-w-11 md:min-h-0 md:min-w-8"
                />
              }
            />
          ) : null}
        </div>
        <DrawerBody className="scroll-py-3 pb-3">
          <BrowserFilterControls
            filters={filters}
            onChange={setFilters}
            advanced
            priceRangeInvalid={priceRangeInvalid}
          />
        </DrawerBody>
        <DrawerFooter className="mt-3 items-center border-t border-border-subtle pt-3">
          {recoverFilters ? null : (
            <Button
              variant="ghost"
              onClick={() => setFilters(unfiltered)}
              size="sm"
              className="min-h-11 px-2 md:min-h-0"
            >
              {t('cardBrowser.reset')}
            </Button>
          )}
          <DrawerClose
            render={
              <Button size="sm" className="min-h-11 px-3 md:min-h-0" disabled={priceRangeInvalid} />
            }
            onClick={() => {
              if (recoverFilters) setFilters(unfiltered);
            }}
          >
            {recoverFilters ? removeLabel : t('cardBrowser.showResults', { count: results.length })}
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );

  return (
    <TooltipProvider>
      <main className="@container/browser mx-auto w-full max-w-400 pb-6 md:px-6 xl:px-10">
        {selected ? (
          <CardDetail
            card={selected}
            onBack={backToResults}
            detailState={detailState}
            editionsState={editionsState}
          />
        ) : null}
        <section hidden={selected !== null} aria-labelledby="browser-title">
          <div className="mb-2 flex flex-wrap items-end justify-between gap-4 md:mb-7">
            <div>
              <Heading
                as="h1"
                id="browser-title"
                size={wide ? '4xl' : '2xl'}
                tabIndex={-1}
                className="outline-none"
              >
                {t('cardBrowser.title')}
              </Heading>
              <Text as="p" size="sm" tone="muted" className="mt-2 hidden md:block">
                {t('cardBrowser.subtitle')}
              </Text>
            </div>
          </div>

          <InputGroup
            controlSize={wide ? 'sm' : 'lg'}
            ref={recentAnchor}
            className="@container/search h-auto flex-wrap gap-1.5 rounded-surface p-1 md:p-1.5"
          >
            <HistoryRoot
              {...(wide ? {} : { side: 'bottom' as const })}
              onOpenChangeComplete={(open) => {
                if (!open && pendingRecentFocus.current) {
                  pendingRecentFocus.current = false;
                  (wide
                    ? searchInput.current
                    : document.querySelector<HTMLElement>('#browser-title')
                  )?.focus({
                    preventScroll: true,
                  });
                }
              }}
              open={selected === null && recentOpen && !filters.query.trim()}
              onOpenChange={setRecentOpen}
              modal={!wide}
            >
              <div className="flex min-h-11 min-w-0 flex-1 items-center md:min-h-0">
                <InputGroupAddon>
                  <Search aria-hidden="true" />
                </InputGroupAddon>
                <InputGroupInput
                  controlSize={wide ? 'sm' : 'lg'}
                  ref={searchInput}
                  onFocus={() => {
                    if (suppressRecentFocus.current) {
                      suppressRecentFocus.current = false;
                      return;
                    }
                    if (wide && !filters.query.trim()) setRecentOpen(true);
                  }}
                  onClick={() => {
                    if (wide && !filters.query.trim()) setRecentOpen(true);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') rememberSearch();
                    if (event.key === 'Escape') setRecentOpen(false);
                    if (event.key === 'ArrowDown' && !filters.query.trim()) {
                      event.preventDefault();
                      flushSync(() => setRecentOpen(true));
                      recentPanel.current
                        ?.querySelector<HTMLButtonElement>('[data-recent-query]')
                        ?.focus();
                    }
                  }}
                  value={filters.query}
                  onChange={(event) => {
                    setFilters({ ...filters, query: event.target.value });
                    setRecentOpen(false);
                  }}
                  className="min-w-0 flex-1 placeholder:text-text-muted md:h-8"
                  aria-label={t('cardBrowser.search')}
                  placeholder={t(
                    wide ? 'cardBrowser.searchPlaceholder' : 'cardBrowser.searchMobilePlaceholder'
                  )}
                />
                {filters.query ? (
                  <InputGroupAddon align="inline-end" className="py-0">
                    <IconButton
                      icon={<X />}
                      aria-label={t('cardBrowser.clearSearch')}
                      onClick={() => setFilters({ ...filters, query: '' })}
                      size={wide ? 'sm' : 'lg'}
                      className="min-h-11 min-w-11 md:min-h-0 md:min-w-0"
                    />
                  </InputGroupAddon>
                ) : (
                  <InputGroupAddon align="inline-end" className="py-0">
                    <HistoryTrigger
                      render={
                        <IconButton
                          icon={<History />}
                          aria-label={t('cardBrowser.recentSearches')}
                          size={wide ? 'sm' : 'lg'}
                        />
                      }
                    />
                  </InputGroupAddon>
                )}
              </div>
              <HistoryContent
                {...(wide
                  ? { anchor: recentAnchor, initialFocus: false, finalFocus: false }
                  : { closeLabel: t('actions.close'), finalFocus: false })}
                ref={recentPanel}
                id="prototype-recent-searches"
                {...(wide
                  ? { align: 'start' as const, className: 'w-[var(--anchor-width)] max-w-112 p-2' }
                  : {})}
                onKeyDown={(event) => {
                  if (wide && event.key === 'Escape') {
                    event.preventDefault();
                    event.stopPropagation();
                    suppressRecentFocus.current = true;
                    flushSync(() => setRecentOpen(false));
                    searchInput.current?.focus();
                    return;
                  }
                  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
                  const options = [
                    ...event.currentTarget.querySelectorAll<HTMLButtonElement>(
                      '[data-recent-query]'
                    ),
                  ];
                  const index = options.indexOf(event.target as HTMLButtonElement);
                  if (index === -1) return;
                  event.preventDefault();
                  options[
                    (index + (event.key === 'ArrowDown' ? 1 : options.length - 1)) % options.length
                  ]?.focus();
                }}
              >
                <HistoryTitle className="px-2 pt-1">
                  <Text size="xs" tone="muted">
                    {t('cardBrowser.recentSearches')}
                  </Text>
                </HistoryTitle>
                <ul className="mt-1">
                  {recent.map((query) => (
                    <li key={query}>
                      <button
                        type="button"
                        data-recent-query
                        onClick={() => {
                          pendingRecentFocus.current = !wide;
                          flushSync(() => {
                            setFilters({ ...filters, query });
                            setRecentOpen(false);
                          });
                          if (wide) searchInput.current?.focus();
                        }}
                        className="flex min-h-11 w-full items-center gap-3 rounded-interactive px-2 text-left text-text-muted outline-none hover:bg-surface-hover focus-visible:bg-surface-hover focus-visible:ring-2 focus-visible:ring-border-focus md:min-h-8"
                      >
                        <History className="size-3.5" aria-hidden="true" />
                        <Text size="sm">{query}</Text>
                      </button>
                    </li>
                  ))}
                </ul>
              </HistoryContent>
            </HistoryRoot>
            {wide ? null : <div className="shrink-0">{filterPanel}</div>}
            {wide ? (
              <div className="flex shrink-0 items-center gap-2">
                <div className="hidden items-center gap-2 @min-[43rem]/search:flex">
                  <Popover>
                    <PopoverTrigger
                      render={
                        <Button
                          variant="ghost"
                          startIcon={<Palette />}
                          size={wide ? 'sm' : 'lg'}
                          className="min-h-11 min-w-11 md:min-h-0 md:min-w-0"
                        />
                      }
                      aria-label={t('cardBrowser.colorsLabel')}
                    >
                      <span className="hidden sm:inline">{t('cardBrowser.colorsLabel')}</span>
                    </PopoverTrigger>
                    <PopoverContent align="start" className="w-auto max-w-[calc(100vw-1rem)] p-3">
                      <PopoverTitle>{t('cardBrowser.colorsLabel')}</PopoverTitle>
                      <BrowserFilterControls filters={filters} onChange={setFilters} colorsOnly />
                    </PopoverContent>
                  </Popover>
                  <BrowserFilterControls filters={filters} onChange={setFilters} rarityOnly />
                </div>
                {filterPanel}
              </div>
            ) : null}

            {wide && activeFilters ? (
              <div className="mt-2 flex w-full flex-wrap items-center gap-2 border-t border-border-subtle pt-2">
                {filters.colors.map((color) => (
                  <Tag
                    key={color}
                    tone="default"
                    onDismiss={() =>
                      setFilters({
                        ...filters,
                        colors: filters.colors.filter((value) => value !== color),
                      })
                    }
                    dismissLabel={t('cardBrowser.removeFilter', {
                      filter: t(`cardBrowser.colors.${color}` as 'cardBrowser.colors.G'),
                    })}
                    className={`h-7 gap-1.5 pl-2 [&_button]:grid [&_button]:size-6 [&_button]:place-items-center ${MANA_CHIP[color] ?? MANA_CHIP['C'] ?? ''}`}
                  >
                    <span aria-hidden="true" className="flex items-center">
                      <ManaSymbol symbol={color} size="sm" />
                    </span>
                    {t(`cardBrowser.colors.${color}` as 'cardBrowser.colors.G')}
                  </Tag>
                ))}
                {filters.rarity ? (
                  <Tag
                    tone="accent"
                    onDismiss={() => setFilters({ ...filters, rarity: '' })}
                    dismissLabel={t('cardBrowser.removeFilter', {
                      filter: t(
                        `cardBrowser.rarities.${filters.rarity}` as 'cardBrowser.rarities.common'
                      ),
                    })}
                    className="h-7 gap-1.5 pl-2 [&_button]:grid [&_button]:size-6 [&_button]:place-items-center"
                  >
                    {t(`cardBrowser.rarities.${filters.rarity}` as 'cardBrowser.rarities.common')}
                  </Tag>
                ) : null}
                {filters.manaValue ? (
                  <Tag
                    tone="accent"
                    onDismiss={() => setFilters({ ...filters, manaValue: '' })}
                    dismissLabel={t('cardBrowser.removeFilter', {
                      filter: t('cardBrowser.manaComparison', {
                        operator: { eq: '=', gte: '≥', lte: '≤' }[filters.manaOperator],
                        value: filters.manaValue,
                      }),
                    })}
                    className="h-7 gap-1.5 pl-2 [&_button]:grid [&_button]:size-6 [&_button]:place-items-center"
                  >
                    {t('cardBrowser.manaComparison', {
                      operator: { eq: '=', gte: '≥', lte: '≤' }[filters.manaOperator],
                      value: filters.manaValue,
                    })}
                  </Tag>
                ) : null}
                {Object.entries(filters.criteria ?? {})
                  .filter(([, value]) => value.trim())
                  .map(([key, value]) => {
                    const label = t(
                      `cardBrowser.criteria.${key as keyof NonNullable<BrowserFilters['criteria']>}`
                    );
                    return (
                      <Tag
                        key={key}
                        tone="accent"
                        onDismiss={() =>
                          setFilters({ ...filters, criteria: { ...filters.criteria, [key]: '' } })
                        }
                        dismissLabel={t('cardBrowser.removeFilter', { filter: label })}
                        className="max-w-full [&_button]:shrink-0"
                      >
                        <span className="min-w-0 truncate">
                          {label} ·{' '}
                          {key === 'identity'
                            ? value
                                .split(',')
                                .map((color) =>
                                  t(`cardBrowser.colors.${color}` as 'cardBrowser.colors.G')
                                )
                                .join(', ')
                            : key === 'finish'
                              ? t(`cardBrowser.finishes.${value}` as 'cardBrowser.finishes.foil')
                              : value
                                  .replace('gte:', '≥ ')
                                  .replace('lte:', '≤ ')
                                  .replace('eq:', '= ')
                                  .split(' | ')
                                  .filter(Boolean)
                                  .map((term) =>
                                    key === 'cardType' || key === 'oracle'
                                      ? t(
                                          `cardBrowser.keywordLabels.${term}` as 'cardBrowser.keywordLabels.Flying',
                                          { defaultValue: term }
                                        )
                                      : term
                                  )
                                  .join(' + ')}
                        </span>
                      </Tag>
                    );
                  })}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setFilters(unfiltered)}
                  className="min-h-8 md:min-h-0"
                >
                  {t('cardBrowser.reset')}
                </Button>
              </div>
            ) : null}
          </InputGroup>

          <div
            ref={resultsToolbar}
            className="my-1 flex scroll-mt-16 flex-wrap items-center justify-between gap-1 md:my-6 md:gap-3 md:border-t md:border-border-subtle md:pt-5"
          >
            <Text
              as="p"
              size="sm"
              tone="muted"
              role="status"
              aria-live="polite"
              data-result-loading={loading || undefined}
            >
              <span data-result-placeholder="text" aria-hidden={loading || undefined}>
                {error
                  ? t('cardBrowser.unavailable')
                  : t('cardBrowser.resultCount', { count: results.length })}
              </span>
              {loading ? <span className="sr-only">{t('cardBrowser.loading')}</span> : null}
            </Text>
            <div className="flex flex-wrap items-center gap-3">
              {wide ? (
                view === 'table' ? null : (
                  <Popover>
                    <PopoverTrigger
                      render={
                        <Button
                          variant="secondary"
                          size="sm"
                          startIcon={<ArrowUpDown />}
                          className="pr-1.5"
                        />
                      }
                      aria-label={t('cardBrowser.sort')}
                      aria-description={`${t(`cardBrowser.sorts.${filters.sort}`)} · ${t(descending ? 'cardBrowser.descending' : 'cardBrowser.ascending')}`}
                    >
                      {sortButtonContent}
                    </PopoverTrigger>
                    <PopoverContent align="end" className="w-64 space-y-3">
                      <PopoverTitle>{t('cardBrowser.sort')}</PopoverTitle>
                      {directionControl}
                      <div
                        role="group"
                        aria-label={t('cardBrowser.sortBy')}
                        className="space-y-0.5"
                      >
                        {SORTS.map((sort) => {
                          const Icon = SORT_ICONS[sort];
                          return (
                            <PopoverClose
                              key={sort}
                              render={
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="w-full justify-start gap-2 px-2 [&_[data-slot=button-content]]:w-full aria-pressed:bg-surface-hover aria-pressed:text-accent-text"
                                />
                              }
                              aria-pressed={filters.sort === sort}
                              onClick={() => setFilters({ ...filters, sort })}
                            >
                              <Icon aria-hidden="true" className="size-4" />
                              {t(`cardBrowser.sorts.${sort}`)}
                              {filters.sort === sort ? (
                                <Check className="ml-auto size-3" aria-hidden="true" />
                              ) : null}
                            </PopoverClose>
                          );
                        })}
                      </div>
                    </PopoverContent>
                  </Popover>
                )
              ) : (
                <Drawer side="bottom">
                  <DrawerTrigger
                    render={
                      <Button
                        variant="secondary"
                        size="lg"
                        startIcon={<ArrowUpDown />}
                        className="px-2"
                        aria-label={`${t('cardBrowser.sort')} · ${t(`cardBrowser.sorts.${filters.sort}`)} · ${t(descending ? 'cardBrowser.descending' : 'cardBrowser.ascending')}`}
                      />
                    }
                  >
                    {sortButtonContent}
                  </DrawerTrigger>
                  <DrawerContent closeLabel={t('actions.close')}>
                    <DrawerTitle className="mb-3">{t('cardBrowser.sort')}</DrawerTitle>
                    {directionControl}
                    <DrawerBody className="mt-3 space-y-1">
                      {SORTS.map((sort) => {
                        const Icon = SORT_ICONS[sort];
                        return (
                          <DrawerClose
                            key={sort}
                            render={
                              <Button
                                variant="ghost"
                                size="lg"
                                className="min-h-12 w-full justify-start aria-pressed:bg-surface aria-pressed:text-accent-text [&_[data-slot=button-content]]:w-full"
                              />
                            }
                            aria-pressed={filters.sort === sort}
                            onClick={() => {
                              if (sort !== filters.sort) setFilters({ ...filters, sort });
                            }}
                          >
                            <Icon className="size-4" aria-hidden="true" />
                            {t(`cardBrowser.sorts.${sort}`)}
                            {sort === filters.sort ? (
                              <Check className="ml-auto size-4" aria-hidden="true" />
                            ) : null}
                          </DrawerClose>
                        );
                      })}
                    </DrawerBody>
                  </DrawerContent>
                </Drawer>
              )}
              {wide ? (
                <ToggleGroup
                  size={wide ? 'sm' : 'lg'}
                  multiple={false}
                  value={[view]}
                  onValueChange={(values) => {
                    const next = values.at(0);
                    if (
                      next === 'gallery' ||
                      next === 'compact' ||
                      next === 'list' ||
                      next === 'table'
                    ) {
                      setView(next);
                    }
                  }}
                  aria-label={t('cardBrowser.view')}
                  spacing={0}
                  variant="secondary"
                >
                  {VIEWS.map(({ value, icon: Icon }) => (
                    <Tooltip key={value}>
                      <TooltipTrigger
                        render={
                          <ToggleGroupItem
                            value={value}
                            aria-label={t(`cardBrowser.views.${value}`)}
                            size={wide ? 'sm' : 'lg'}
                            className="min-h-11 min-w-11 aria-pressed:[&_svg]:stroke-[2.5] md:min-h-0 md:min-w-8"
                          />
                        }
                      >
                        <Icon className="size-4" aria-hidden="true" />
                      </TooltipTrigger>
                      <TooltipContent>{t(`cardBrowser.views.${value}`)}</TooltipContent>
                    </Tooltip>
                  ))}
                </ToggleGroup>
              ) : null}
            </div>
          </div>

          {error ? (
            <section
              role="alert"
              aria-labelledby="card-browser-error-title"
              className="relative isolate flex min-h-72 flex-col items-center justify-center gap-4 overflow-hidden rounded-surface bg-surface px-5 py-6 text-center md:min-h-88 md:gap-5 md:px-10 md:py-10"
            >
              <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-error" />
              <span
                aria-hidden="true"
                className="flex size-12 items-center justify-center rounded-badge bg-error-subtle text-error-text md:size-16"
              >
                <WifiOff className="size-7 md:size-8" />
              </span>
              <div className="max-w-prose space-y-3">
                <Heading as="h2" id="card-browser-error-title" size={wide ? '2xl' : 'xl'}>
                  {t('cardBrowser.errorTitle')}
                </Heading>
                <Text as="p" size="sm" tone="muted">
                  {t('cardBrowser.errorHelp')}
                </Text>
              </div>
              <Button size={wide ? 'md' : 'lg'} onClick={() => setRecovered(true)}>
                {t('cardBrowser.retry')}
              </Button>
            </section>
          ) : !loading && results.length === 0 ? (
            <div className="flex min-h-80 flex-col items-center justify-center gap-4 text-center">
              <Search className="size-8 text-text-muted" aria-hidden="true" />
              <Heading as="h2" size="xl">
                {t('cardBrowser.emptyTitle')}
              </Heading>
              <Text as="p" size="sm" tone="muted">
                {t(recoverFilters ? 'cardBrowser.filterConflict' : 'cardBrowser.emptyHelp')}
              </Text>
              <Button
                variant="secondary"
                onClick={() => {
                  setFilters(
                    recoverFilters ? unfiltered : { ...DEFAULT_FILTERS, sort: filters.sort }
                  );
                  setRecovered(true);
                }}
                className="min-h-11 md:min-h-0"
              >
                {recoverFilters ? removeLabel : t('cardBrowser.clearAll')}
              </Button>
            </div>
          ) : (
            <div
              role={loading ? 'region' : undefined}
              aria-busy={loading || undefined}
              aria-label={loading ? t('cardBrowser.loading') : undefined}
            >
              <CardResults
                loading={loading}
                cards={visibleResults}
                savedIds={savedIds}
                toggleSaved={toggleSaved}
                sort={filters.sort}
                descending={descending}
                onSort={changeSort}
                view={view}
                auraStyle={auraStyle}
                smokeStyle={smokeStyle}
                onSelect={openCard}
              />
            </div>
          )}
          {!error && pageCount > 1 ? (
            <nav
              data-result-loading={loading || undefined}
              inert={loading}
              aria-hidden={loading || undefined}
              aria-label={t('cardBrowser.pagination')}
              className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-5"
            >
              <Text data-result-placeholder="text" size="xs" tone="muted">
                {t('cardBrowser.pageRange', {
                  start: (page - 1) * pageSize + 1,
                  end: Math.min(page * pageSize, results.length),
                  count: results.length,
                })}
              </Text>
              <div className="flex items-center gap-2">
                <IconButton
                  data-result-placeholder="option"
                  icon={<ChevronLeft />}
                  aria-label={t('cardBrowser.previousPage')}
                  disabled={page === 1}
                  size={wide ? 'sm' : 'lg'}
                  className="min-h-11 min-w-11 md:min-h-0 md:min-w-0"
                  onClick={() => changePage(page - 1)}
                />
                {Array.from({ length: pageCount }, (_, index) => (
                  <Button
                    data-result-placeholder="option"
                    key={index}
                    variant={page === index + 1 ? 'secondary' : 'ghost'}
                    aria-current={page === index + 1 ? 'page' : undefined}
                    aria-label={t('cardBrowser.page', { page: index + 1 })}
                    size={wide ? 'sm' : 'lg'}
                    className="min-h-11 min-w-11 md:min-h-0 md:min-w-0"
                    onClick={() => changePage(index + 1)}
                  >
                    {index + 1}
                  </Button>
                ))}
                <IconButton
                  data-result-placeholder="option"
                  icon={<ChevronRight />}
                  aria-label={t('cardBrowser.nextPage')}
                  disabled={page === pageCount}
                  size={wide ? 'sm' : 'lg'}
                  className="min-h-11 min-w-11 md:min-h-0 md:min-w-0"
                  onClick={() => changePage(page + 1)}
                />
              </div>
            </nav>
          ) : null}
        </section>
      </main>
    </TooltipProvider>
  );
}
