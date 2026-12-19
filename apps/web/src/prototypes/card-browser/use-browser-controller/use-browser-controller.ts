import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { useMediaQuery, BREAKPOINTS } from '@decksmith/web-ui';
import { filterPrototypeCards } from '../filter-prototype-cards';
import { prototypeCards } from '../prototype-cards';
import type {
  AuraStyle,
  BrowserFilters,
  BrowserState,
  BrowserView,
  PrototypeCard,
  SmokeStyle,
} from '../card-browser.types';
import { DEFAULT_FILTERS } from '../default-filters';
import { useCardNavigation } from '../use-card-navigation/use-card-navigation';
/** Coordinates local fixture search, paging and preview navigation for Storybook. */
export function useBrowserController({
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
  function changeSort(sort: BrowserFilters['sort']) {
    setFilters({ ...filters, sort });
    setDescending(sort === filters.sort ? !descending : false);
  }

  const { openCard, backToResults } = useCardNavigation(setSelected);
  return {
    changeSort,
    t,
    filters,
    setFilters,
    savedIds,
    page,
    setPage,
    descending,
    setDescending,
    recentOpen,
    setRecentOpen,
    recentAnchor,
    suppressRecentFocus,
    pendingRecentFocus,
    recentPanel,
    searchInput,
    recent,
    rememberSearch,
    view,
    setView,
    selected,
    wide,
    resultsToolbar,
    toggleSaved,
    changePage,
    results,
    pageSize,
    pageCount,
    visibleResults,
    activeFilters,
    priceRangeInvalid,
    error,
    loading,
    unfiltered,
    recoverFilters,
    removeLabel,
    backToResults,
    openCard,
    setRecovered,
    detailState,
    editionsState,
    auraStyle,
    smokeStyle,
  };
}

export type BrowserBindings = ReturnType<typeof useBrowserController>;
