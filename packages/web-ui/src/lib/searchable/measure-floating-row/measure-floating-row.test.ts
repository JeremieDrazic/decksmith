import { Virtualizer } from '@tanstack/react-virtual';
import { noop } from '@decksmith/utils';
import { afterEach, describe, expect, it } from 'vitest';

import { measureFloatingRow } from './measure-floating-row';

const ESTIMATE = 32;

function virtualizer() {
  return new Virtualizer<HTMLDivElement, HTMLDivElement>({
    count: 10,
    getScrollElement: () => null,
    estimateSize: () => ESTIMATE,
    scrollToFn: noop,
    observeElementRect: () => noop,
    observeElementOffset: () => noop,
  });
}

/** A mounted row whose laid-out height is `height`, inside a popup placed or not. */
function row(height: number, placed: boolean) {
  const popup = document.createElement('div');
  if (placed) popup.style.setProperty('--anchor-width', '390px');
  const element = document.createElement('div');
  element.dataset['index'] = '3';
  Object.defineProperty(element, 'offsetHeight', { value: height });
  popup.append(element);
  document.body.append(popup);
  return element;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('measureFloatingRow', () => {
  it('reads the height of a row mounted in a popup that is placed', () => {
    expect(measureFloatingRow(row(48, true), undefined, virtualizer())).toBe(48);
  });

  it('keeps the estimate of a row mounted before the popup is placed', () => {
    expect(measureFloatingRow(row(48, false), undefined, virtualizer())).toBe(ESTIMATE);
  });

  it('takes the height the resize observer reports, placed or not', () => {
    const entry = { borderBoxSize: [{ blockSize: 30.4, inlineSize: 390 }] };
    expect(
      measureFloatingRow(row(48, false), entry as unknown as ResizeObserverEntry, virtualizer())
    ).toBe(30);
  });
});
