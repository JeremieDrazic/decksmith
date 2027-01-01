import type { SetSymbol } from '@decksmith/schema/card/sets';

const XML_ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
};

/** Makes a stored value safe inside a double-quoted XML attribute. */
function escapeAttribute(value: string): string {
  return value.replaceAll(/[&<>"]/g, (character) => XML_ENTITIES[character] ?? character);
}

/**
 * Draws a stored set symbol as an SVG document (ADR-0036).
 *
 * The document holds `<path>` elements and nothing else, each value escaped: whatever the stored
 * data is, it cannot add an element or an attribute, so the file carries no script and no link.
 * The paths take the default fill (opaque black): the file is made to be used as a mask, where
 * only its opacity counts and the page gives the colour.
 *
 * @param symbol - The symbol's viewBox and paths
 * @returns The SVG markup
 */
export function toSetSymbolSvg(symbol: SetSymbol): string {
  const paths = symbol.paths
    .map(
      (path) =>
        `<path d="${escapeAttribute(path.d)}"${path.evenOdd ? ' fill-rule="evenodd"' : ''}/>`
    )
    .join('');
  const viewBox = escapeAttribute(symbol.viewBox);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${paths}</svg>`;
}
