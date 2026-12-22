import type { AdvancedCriteria, BrowserFilters, PrototypeCard } from './card-browser.types';

function matchesCriteria(card: PrototypeCard, criteria: AdvancedCriteria): boolean {
  const { edition, format, cardType, oracle, minimumPrice, maximumPrice } = criteria;
  const identity = criteria.identity?.split(',') ?? [];
  const allowedColors = new Set(identity.filter((color) => color !== 'C'));
  const matchesStats = (['power', 'toughness', 'loyalty', 'defense'] as const).every((key) => {
    const comparison = criteria[key];
    if (!comparison) return true;
    const match = /^(eq|gte|lte):(-?\d+(?:\.\d+)?)$/.exec(comparison);
    const printed = card[key];
    if (!match || printed === null || !/^-?\d+(?:\.\d+)?$/.test(printed)) return false;
    const value = Number(printed);
    const bound = Number(match[2]);
    return match[1] === 'gte'
      ? value >= bound
      : match[1] === 'lte'
        ? value <= bound
        : value === bound;
  });
  const price = card.price === null ? null : Number(card.price);
  return (
    matchesStats &&
    (!criteria.identity || card.colorIdentity.every((color) => allowedColors.has(color))) &&
    (!criteria.finish || card.finishes.includes(criteria.finish)) &&
    (!edition?.trim() ||
      card.setCode.toLowerCase() === edition.trim().toLowerCase() ||
      Boolean(card.setName?.toLowerCase().includes(edition.trim().toLowerCase()))) &&
    (!format || ['legal', 'restricted'].includes(card.legalities[format] ?? '')) &&
    (!cardType?.trim() ||
      cardType
        .split(' | ')
        .filter((term) => term.trim())
        .every((term) => card.typeLine?.toLowerCase().includes(term.trim().toLowerCase()))) &&
    (!oracle?.trim() ||
      oracle
        .split(' | ')
        .filter((term) => term.trim())
        .every((term) => card.oracleText?.toLowerCase().includes(term.trim().toLowerCase()))) &&
    (!minimumPrice || (price !== null && price >= Number(minimumPrice))) &&
    (!maximumPrice || (price !== null && price <= Number(maximumPrice)))
  );
}

/** Local fixture matching for visual evaluation; this is not the API search implementation. */
export function filterPrototypeCards(
  cards: PrototypeCard[],
  filters: BrowserFilters,
  descending = false
): PrototypeCard[] {
  const query = filters.query.trim().toLocaleLowerCase();
  return cards
    .filter(
      (card) =>
        (!query ||
          `${card.name} ${card.typeLine ?? ''} ${card.oracleText ?? ''}`
            .toLocaleLowerCase()
            .includes(query)) &&
        (filters.colors.length === 0 ||
          filters.colors.some((color) =>
            color === 'C' ? card.colors.length === 0 : card.colors.some((value) => value === color)
          )) &&
        (!filters.rarity || card.rarity === filters.rarity) &&
        matchesCriteria(card, filters.criteria ?? {}) &&
        (filters.manaValue === '' ||
          (filters.manaOperator === 'gte'
            ? card.cmc >= Number(filters.manaValue)
            : filters.manaOperator === 'lte'
              ? card.cmc <= Number(filters.manaValue)
              : card.cmc === Number(filters.manaValue)))
    )
    .sort((left, right) => {
      if (filters.sort === 'price' && (left.price === null || right.price === null)) {
        if (left.price === null && right.price !== null) return 1;
        if (right.price === null && left.price !== null) return -1;
      }
      let order = 0;
      switch (filters.sort) {
        case 'cmc': {
          order = left.cmc - right.cmc;
          break;
        }
        case 'set': {
          order = left.setCode.localeCompare(right.setCode);
          break;
        }
        case 'type': {
          order = (left.typeLine ?? '').localeCompare(right.typeLine ?? '');
          break;
        }
        case 'owned': {
          order = left.owned - right.owned;
          break;
        }
        case 'proxies': {
          order = left.proxies - right.proxies;
          break;
        }
        case 'decks': {
          order = left.decks.length - right.decks.length;
          break;
        }
        case 'price': {
          order =
            (left.price === null ? Infinity : Number(left.price)) -
            (right.price === null ? Infinity : Number(right.price));
          break;
        }
      }
      return (descending ? -1 : 1) * (order || left.name.localeCompare(right.name));
    });
}
