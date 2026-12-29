/**
 * One criterion of the card filter panel: the unit a filter chip edits. Each has one control,
 * rendered by `CardFilterControl` in the panel and in the chip's editor alike.
 */
export type CardFilterCriterion =
  | 'color'
  | 'identity'
  | 'mana'
  | 'rarity'
  | 'format'
  | 'edition'
  | 'finish'
  | 'cardType'
  | 'oracle'
  | 'keyword';
