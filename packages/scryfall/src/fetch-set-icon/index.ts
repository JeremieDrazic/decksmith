/**
 * Scryfall asks every request to identify itself with a User-Agent — omitting it risks being
 * throttled or blocked. See their API guidelines.
 */
const REQUEST_HEADERS = {
  'User-Agent': 'Decksmith/1.0 (+https://github.com/JeremieDrazic/decksmith)',
  Accept: 'image/svg+xml',
};

/**
 * Downloads one set icon's SVG text. A thin network layer on purpose: `parseSetIcon` turns
 * the text into data, so parsing stays testable without the wire.
 *
 * @param uri - The set's `icon_svg_uri`
 * @returns The SVG document as text
 * @throws If the request fails (non-2xx status)
 */
export async function fetchSetIcon(uri: string): Promise<string> {
  const res = await fetch(uri, { headers: REQUEST_HEADERS });
  if (!res.ok) {
    throw new Error(`Scryfall set icon request failed: ${res.status} ${res.statusText}`);
  }
  return res.text();
}
