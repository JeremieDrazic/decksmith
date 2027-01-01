import { describe, expect, it } from 'vitest';

import { toSetSymbolSvg } from './to-set-symbol-svg.js';

describe('toSetSymbolSvg', () => {
  it('draws one path per stored path, inside the symbol viewBox', () => {
    const svg = toSetSymbolSvg({
      viewBox: '0 0 32 32',
      paths: [
        { d: 'M0 0h32v32z', evenOdd: false },
        { d: 'M4 4h8v8z', evenOdd: false },
      ],
    });

    expect(svg).toBe(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">' +
        '<path d="M0 0h32v32z"/><path d="M4 4h8v8z"/></svg>'
    );
  });

  it('marks only the paths filled with the even-odd rule', () => {
    const svg = toSetSymbolSvg({
      viewBox: '0 0 8 8',
      paths: [
        { d: 'M0 0z', evenOdd: true },
        { d: 'M1 1z', evenOdd: false },
      ],
    });

    expect(svg).toContain('<path d="M0 0z" fill-rule="evenodd"/>');
    expect(svg).toContain('<path d="M1 1z"/>');
  });

  it('escapes a stored value that tries to close its attribute or add an element', () => {
    const svg = toSetSymbolSvg({
      viewBox: '0 0 8 8" onload="alert(1)',
      paths: [{ d: 'M0 0z"/><script>alert(1)</script><path d="', evenOdd: false }],
    });

    expect(svg).not.toContain('<script');
    expect(svg).not.toContain('" onload="');
    expect(svg).toContain('viewBox="0 0 8 8&quot; onload=&quot;alert(1)"');
    expect(svg).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(svg.match(/<path /g)).toHaveLength(1);
  });

  it('escapes an ampersand once', () => {
    const svg = toSetSymbolSvg({
      viewBox: '0 0 8 8',
      paths: [{ d: 'M0 0&amp;z', evenOdd: false }],
    });

    expect(svg).toContain('d="M0 0&amp;amp;z"');
  });
});
