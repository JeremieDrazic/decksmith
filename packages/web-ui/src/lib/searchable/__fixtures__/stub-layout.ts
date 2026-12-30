import { afterEach, beforeEach, vi } from 'vitest';

/**
 * Gives every element a real-looking box in jsdom, which has no layout: a virtualized option list
 * measures a zero-height viewport otherwise and mounts no row. Call it at the top of a test file.
 */
export function stubLayout() {
  beforeEach(() => {
    // The virtualizer sizes its viewport from clientWidth/clientHeight, and rows from their box.
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(400);
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(320);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
      DOMRect.fromRect({ width: 320, height: 36 })
    );
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });
}
