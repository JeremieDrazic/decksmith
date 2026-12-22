import { describe, expect, it } from 'vitest';
import { imageRectToUv } from './image-rect-to-uv';

describe('imageRectToUv', () => {
  it('uses the entire specified portrait artwork rectangle without insetting its edges', () => {
    const [left, bottom, right, top] = imageRectToUv([50, 100, 550, 600], [600, 900]);
    expect(left * 600).toBeCloseTo(50);
    expect(right * 600).toBeCloseTo(550);
    expect((1 - top) * 900).toBeCloseTo(100);
    expect((1 - bottom) * 900).toBeCloseTo(600);
  });
  it('maps a full-bleed image onto the entire UV plane', () => {
    expect(imageRectToUv([0, 0, 672, 936], [672, 936])).toEqual([0, 0, 1, 1]);
  });
  it('normalizes each axis separately for a landscape crop', () => {
    expect(imageRectToUv([100, 50, 300, 150], [400, 200])).toEqual([0.25, 0.25, 0.75, 0.75]);
  });
});
