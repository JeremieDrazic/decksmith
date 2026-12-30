import { describe, expect, it } from 'vitest';

import { highlightScroll } from './highlight-scroll';

describe('highlightScroll', () => {
  it('brings an option highlighted on open or by a search into view', () => {
    expect(highlightScroll('none', 40, 100)).toBe('end');
  });

  it('jumps when the keyboard wraps to the first or the last option', () => {
    expect(highlightScroll('keyboard', 0, 100)).toBe('end');
    expect(highlightScroll('keyboard', 99, 100)).toBe('start');
  });

  it('never scrolls under the pointer, nor on a single keyboard step', () => {
    expect(highlightScroll('pointer', 99, 100)).toBeNull();
    expect(highlightScroll('keyboard', 40, 100)).toBeNull();
  });

  it('treats a one-option list as both ends', () => {
    expect(highlightScroll('keyboard', 0, 1)).toBe('start');
  });
});
