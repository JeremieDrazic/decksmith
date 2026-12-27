import { describe, expect, it } from 'vitest';

import { matchesOption } from './matches-option';

const FOUNDATIONS = { value: 'fdn', label: 'Foundations' };

describe('matchesOption', () => {
  it('matches the label or the key, ignoring case', () => {
    expect(matchesOption(FOUNDATIONS, 'found')).toBe(true);
    expect(matchesOption(FOUNDATIONS, 'FDN')).toBe(true);
  });

  it('matches everything for an empty or blank draft', () => {
    expect(matchesOption(FOUNDATIONS, '')).toBe(true);
    expect(matchesOption(FOUNDATIONS, '   ')).toBe(true);
  });

  it('does not match an unrelated draft', () => {
    expect(matchesOption(FOUNDATIONS, 'commander')).toBe(false);
  });
});
