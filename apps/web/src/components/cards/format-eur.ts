/**
 * Format a Cardmarket EUR price (a decimal string like "1.50", as the API sends it) as a
 * locale-aware currency string — "€1.50" in English, "1,50 €" in French. Returns `null`
 * for a missing, blank or unparseable value, so the caller shows its unknown-price
 * fallback instead of a fabricated amount.
 *
 * @param value - The EUR amount as a decimal string, or null when the price is unknown.
 * @param locale - The active locale (e.g. i18next's `language`), for symbol and separators.
 * @returns The formatted currency string, or null when there is no usable amount.
 */
export function formatEur(value: string | null, locale: string): string | null {
  if (value === null || value.trim() === '') {
    return null;
  }
  const amount = Number(value);
  if (Number.isNaN(amount)) {
    return null;
  }
  return new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' }).format(amount);
}
