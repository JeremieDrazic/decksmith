import type { SetIcon, SetIconPath } from './set-icon.types.js';

/** Every tag, opening, closing or self-closing: its name and its attributes. */
const TAG = /<(\/?)([a-zA-Z][\w:-]*)\b([^>]*?)(\/?)>/g;
/**
 * A path's `d` may only hold path commands and numbers. Anything else is rejected, so what we store
 * and later render can never carry markup or script, whatever the source served.
 */
const PATH_DATA = /^[MmLlHhVvCcSsQqTtAaZz\d\s.,eE+-]+$/;
/** The tags whose `fill-rule` their descendant paths inherit. */
const CONTAINERS = new Set(['svg', 'g']);

/** Reads one attribute's value from a tag's attribute string. */
function attribute(attributes: string, name: string): string | undefined {
  return new RegExp(`(?:^|\\s)${name}="([^"]*)"`).exec(attributes)?.[1];
}

/** `true` for evenodd, `false` for nonzero, `undefined` when the tag does not set it. */
function ownEvenOdd(attributes: string): boolean | undefined {
  const rule = attribute(attributes, 'fill-rule');
  return rule === undefined ? undefined : rule === 'evenodd';
}

/** The `viewBox` of the root `<svg>`, normalised to four space-separated numbers. */
function readViewBox(svg: string): string | null {
  const raw = /<svg\b([^>]*)>/.exec(svg)?.[1];
  const viewBox = raw
    ? attribute(raw, 'viewBox')
        ?.trim()
        .replaceAll(/[\s,]+/g, ' ')
    : undefined;
  return viewBox && /^(?:-?[\d.eE+-]+ ){3}-?[\d.eE+-]+$/.test(viewBox) ? viewBox : null;
}

/**
 * Turns a set icon's SVG text into data: its `viewBox` and, for each `<path>`, its `d` and its fill
 * rule (ADR-0036). The rule is the path's own `fill-rule`, else the nearest `<g>` or `<svg>` that
 * sets one, else SVG's default `nonzero` — 44 of Scryfall's icons use `evenodd` to cut holes. Every
 * Scryfall set icon is made of paths only (checked over all of them: no other shape, no transform),
 * so nothing else is kept — not a style, not another attribute, not a tag.
 *
 * Pure: no I/O. The worker fetches the text from the set's `icon_svg_uri`.
 *
 * @param svg - The icon document as text
 * @returns The icon as data, or `null` when there is no valid `viewBox` or no valid path (the UI
 *   then shows the set code instead)
 */
export function parseSetIcon(svg: string): SetIcon | null {
  const viewBox = readViewBox(svg);
  if (!viewBox) {
    return null;
  }
  const paths: SetIconPath[] = [];
  // The fill rule each open container passes down; the bottom entry is SVG's default.
  const inherited: boolean[] = [false];
  for (const [, closing, rawName, attributes = '', selfClosing] of svg.matchAll(TAG)) {
    const name = rawName?.toLowerCase() ?? '';
    if (CONTAINERS.has(name)) {
      if (closing) {
        inherited.pop();
      } else if (!selfClosing) {
        inherited.push(ownEvenOdd(attributes) ?? inherited.at(-1) ?? false);
      }
    } else if (name === 'path' && !closing) {
      const d = attribute(attributes, 'd')?.trim() ?? '';
      if (d !== '' && PATH_DATA.test(d)) {
        paths.push({ d, evenOdd: ownEvenOdd(attributes) ?? inherited.at(-1) ?? false });
      }
    }
  }
  return paths.length > 0 ? { viewBox, paths } : null;
}
