/** Convert a top-left image pixel rectangle to bottom-left shader UV bounds. */
export function imageRectToUv(
  [left, top, right, bottom]: readonly [number, number, number, number],
  [width, height]: readonly [number, number]
): [number, number, number, number] {
  return [left / width, 1 - bottom / height, right / width, 1 - top / height];
}
