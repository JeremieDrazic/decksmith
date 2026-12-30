import { describe, expect, it } from 'vitest';

import { parseSetIcon } from './index.js';

// Shaped like Scryfall's set icons: an XML prolog, a root <svg> with a viewBox, paths (some in a <g>).
const ICON = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="32" height="32">
  <path fill="#000" d="M512 0L1024 1024H0Z"/>
  <g><path d="M10 10
    l5.5 -2e1 z"/></g>
</svg>`;

describe('parseSetIcon', () => {
  it('keeps the viewBox and every path, in order, and nothing else', () => {
    expect(parseSetIcon(ICON)).toEqual({
      viewBox: '0 0 1024 1024',
      paths: [
        { d: 'M512 0L1024 1024H0Z', evenOdd: false },
        { d: 'M10 10\n    l5.5 -2e1 z', evenOdd: false },
      ],
    });
  });

  it('takes each path its fill rule: its own, else its group, else the svg, else nonzero', () => {
    const svg = `<svg viewBox="0 0 10 10" fill-rule="evenodd">
      <path d="M0 0h1"/>
      <g fill-rule="nonzero">
        <path d="M0 0h2"/>
        <path fill-rule="evenodd" d="M0 0h3"/>
      </g>
      <g><path d="M0 0h4"/></g>
    </svg>`;
    expect(parseSetIcon(svg)?.paths).toEqual([
      { d: 'M0 0h1', evenOdd: true },
      { d: 'M0 0h2', evenOdd: false },
      { d: 'M0 0h3', evenOdd: true },
      { d: 'M0 0h4', evenOdd: true },
    ]);
  });

  it('normalises a comma-separated viewBox', () => {
    const svg = '<svg viewBox="0,0, 32,32"><path d="M0 0h32v32z"/></svg>';
    expect(parseSetIcon(svg)?.viewBox).toBe('0 0 32 32');
  });

  it('drops a path whose d is not path data, so no markup or script is ever kept', () => {
    const svg =
      '<svg viewBox="0 0 10 10"><path d="M0 0h10"/><path d="javascript:alert(1)"/><path d="M0 0&quot;/>"/></svg>';
    expect(parseSetIcon(svg)).toEqual({
      viewBox: '0 0 10 10',
      paths: [{ d: 'M0 0h10', evenOdd: false }],
    });
  });

  it('returns null without a valid viewBox', () => {
    expect(parseSetIcon('<svg><path d="M0 0h10"/></svg>')).toBeNull();
    expect(parseSetIcon('<svg viewBox="0 0 10"><path d="M0 0h10"/></svg>')).toBeNull();
  });

  it('returns null when there is no usable path', () => {
    expect(parseSetIcon('<svg viewBox="0 0 10 10"><circle r="5"/></svg>')).toBeNull();
    expect(parseSetIcon('not an svg')).toBeNull();
  });
});
