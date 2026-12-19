import type { Card, CardSearchResult } from '@decksmith/schema/card/card';
import type { CardPrint, CardPrintSummary } from '@decksmith/schema/card/card-print';

export type PrototypeCard = CardSearchResult &
  Pick<
    Card,
    'oracleText' | 'legalities' | 'colorIdentity' | 'power' | 'toughness' | 'loyalty' | 'defense'
  > &
  Pick<CardPrintSummary, 'rarity' | 'setCode' | 'collectorNumber' | 'price'> &
  Pick<CardPrint, 'setName' | 'finishes'> & {
    otherPrints: (Pick<CardPrintSummary, 'setCode' | 'collectorNumber' | 'price'> & {
      setName: string;
      artist: string;
      imageUrl: string | null;
    })[];
    rulings?: { date: string; key: 'cultivateRuling'; source: string }[] | undefined;
    owned: number;
    proxies: number;
    artUrl: string | null;
    artist: string;
    decks: { id: string; name: string; quantity: number; artUrl: string | null }[];
  };

export type BrowserView = 'gallery' | 'compact' | 'list' | 'table';
export type BrowserState = 'ready' | 'loading' | 'empty' | 'error';
export type AdvancedCriteria = Partial<
  Record<
    | 'edition'
    | 'format'
    | 'cardType'
    | 'oracle'
    | 'minimumPrice'
    | 'maximumPrice'
    | 'identity'
    | 'finish'
    | 'power'
    | 'toughness'
    | 'loyalty'
    | 'defense',
    string
  >
>;
export type BrowserFilters = {
  criteria?: AdvancedCriteria;
  query: string;
  colors: string[];
  rarity: string;
  manaValue: string;
  manaOperator: 'eq' | 'gte' | 'lte';
  sort: 'name' | 'cmc' | 'type' | 'set' | 'owned' | 'proxies' | 'decks' | 'price';
};

export type AuraStyle = 'panel' | 'ribbon' | 'soft';
export type SmokeStyle = 'incense' | 'mist' | 'arcane';

export type CardResultsProps = {
  cards: PrototypeCard[];
  savedIds: ReadonlySet<string>;
  toggleSaved: (id: string) => void;
  loading?: boolean;
  view: BrowserView;
  auraStyle: AuraStyle;
  smokeStyle: SmokeStyle;
  onSelect: (card: PrototypeCard) => void;
  sort: BrowserFilters['sort'];
  descending: boolean;
  onSort: (column: BrowserFilters['sort']) => void;
};
