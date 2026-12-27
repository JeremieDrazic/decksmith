import { describe, expect, it } from 'vitest';

import { LIST_MAX_HEIGHT } from './list-max-height';

describe('LIST_MAX_HEIGHT', () => {
  it('is a spacing-scale max-height, not an arbitrary value', () => {
    expect(LIST_MAX_HEIGHT).toMatch(/^max-h-\d+$/);
  });

  it('is a single class, so it can be composed into any list className', () => {
    expect(LIST_MAX_HEIGHT.split(' ')).toHaveLength(1);
  });
});
