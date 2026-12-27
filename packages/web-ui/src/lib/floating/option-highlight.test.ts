import { describe, expect, it } from 'vitest';

import { OPTION_HIGHLIGHT } from './option-highlight';

describe('OPTION_HIGHLIGHT', () => {
  const classes = OPTION_HIGHLIGHT.join(' ');

  it('draws the cue with the focus token, only while the item is highlighted', () => {
    expect(classes).toContain('data-[highlighted]:before:bg-border-focus');
    expect(classes).not.toMatch(/(^|\s)before:bg-/);
  });

  it('positions an absolute bar, so the item must be the positioning context', () => {
    expect(classes).toContain('before:absolute');
    expect(classes).toContain('before:pointer-events-none');
  });

  it('never uses a raw colour or CSS variable', () => {
    expect(classes).not.toMatch(/#[0-9a-f]{3,8}|var\(--/i);
  });
});
