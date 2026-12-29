import { describe, expect, it } from 'vitest';

import { OPTION_HIGHLIGHT } from './option-highlight';

describe('OPTION_HIGHLIGHT', () => {
  const classes = OPTION_HIGHLIGHT.join(' ');

  it('draws the accessible cue with the focus token, only while the item is highlighted', () => {
    expect(classes).toContain('data-[highlighted]:ring-border-focus');
    expect(classes).toContain('data-[highlighted]:ring-inset');
    expect(classes).not.toMatch(/(^|\s)ring-border-focus/);
  });

  it('plays the foil sheen only on highlight and only when motion is allowed', () => {
    expect(classes).toContain('motion-safe:data-[highlighted]:before:animate-foil-sheen');
    expect(classes).not.toMatch(/(^|\s)before:animate-/);
  });

  it('keeps the sheen out of the way: absolute, unclickable, clipped by the item', () => {
    expect(classes).toContain('before:absolute');
    expect(classes).toContain('before:pointer-events-none');
    expect(classes).toContain('overflow-hidden');
  });

  it('paints the sheen under the label, so the text keeps its contrast', () => {
    expect(classes).toContain('isolate');
    expect(classes).toContain('before:-z-10');
  });

  it('never uses a raw colour or CSS variable', () => {
    expect(classes).not.toMatch(/#[0-9a-f]{3,8}|var\(--/i);
  });
});
