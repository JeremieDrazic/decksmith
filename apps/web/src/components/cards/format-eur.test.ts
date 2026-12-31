import { describe, expect, it } from 'vitest';

import { formatEur } from './format-eur';

describe('formatEur', () => {
  it('formats a decimal string as English EUR currency', () => {
    expect(formatEur('4.50', 'en')).toBe('€4.50');
  });

  it('formats with French separators and symbol placement', () => {
    const formatted = formatEur('1.5', 'fr');
    // French puts the symbol last and uses a comma decimal; the exact space before € is a
    // locale narrow no-break space, so match loosely rather than pin the byte.
    expect(formatted).toMatch(/1,50/);
    expect(formatted).toContain('€');
  });

  it('pads to two decimals regardless of the input precision', () => {
    expect(formatEur('2', 'en')).toBe('€2.00');
  });

  it('keeps each locale its own format when called in turn', () => {
    expect(formatEur('3', 'en')).toBe('€3.00');
    expect(formatEur('3', 'fr')).toMatch(/3,00/);
    expect(formatEur('3', 'en')).toBe('€3.00');
  });

  it('returns null for an unknown (null) price', () => {
    expect(formatEur(null, 'en')).toBeNull();
  });

  it('returns null for a blank string', () => {
    expect(formatEur('   ', 'en')).toBeNull();
  });

  it('returns null for an unparseable value', () => {
    expect(formatEur('N/A', 'en')).toBeNull();
  });
});
