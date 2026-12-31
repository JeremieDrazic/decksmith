/** One formatter per locale: building an `Intl.NumberFormat` costs about 25 times a `format`. */
const formatters = new Map<string, Intl.NumberFormat>();

function eurFormatter(locale: string): Intl.NumberFormat {
  let formatter = formatters.get(locale);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' });
    formatters.set(locale, formatter);
  }
  return formatter;
}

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
  return eurFormatter(locale).format(amount);
}
