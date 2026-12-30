import { describe, expect, it } from 'vitest';

import type { SearchOption } from '@decksmith/web-ui';

import { withSelectedOptions } from './with-selected-options';

const LISTED: SearchOption[] = [
  { value: 'fdn', label: 'Foundations' },
  { value: 'blb', label: 'Bloomburrow' },
];
const toOption = (value: string): SearchOption => ({ value, label: value.toUpperCase() });

describe('withSelectedOptions', () => {
  it('returns the same list when every selected value is listed', () => {
    expect(withSelectedOptions(LISTED, ['blb'], toOption)).toBe(LISTED);
  });

  it('returns the same list when nothing is selected', () => {
    expect(withSelectedOptions(LISTED, [], toOption)).toBe(LISTED);
  });

  it('adds a stand-in option, after the list, for a selected value the list lacks', () => {
    expect(withSelectedOptions(LISTED, ['fdn', 'zzz'], toOption)).toEqual([
      ...LISTED,
      { value: 'zzz', label: 'ZZZ' },
    ]);
  });

  it('labels every selected value while the list is still empty', () => {
    expect(withSelectedOptions([], ['fdn', 'blb'], toOption)).toEqual([
      { value: 'fdn', label: 'FDN' },
      { value: 'blb', label: 'BLB' },
    ]);
  });
});
