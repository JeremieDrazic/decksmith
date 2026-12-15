import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { useTokenValue } from './use-token-value';

describe('useTokenValue', () => {
  afterEach(() => {
    document.documentElement.style.cssText = '';
    document.documentElement.className = '';
  });

  it('reads the --<token> custom property off <html>', () => {
    document.documentElement.style.setProperty('--accent', '#e8b84b');

    const { result } = renderHook(() => useTokenValue('accent'));

    expect(result.current).toBe('#e8b84b');
  });

  it('falls back to the --color-<token> property when the bare one is absent', () => {
    document.documentElement.style.setProperty('--color-brand', '#c49a1a');

    const { result } = renderHook(() => useTokenValue('brand'));

    expect(result.current).toBe('#c49a1a');
  });

  it('returns an empty string for an unknown token', () => {
    const { result } = renderHook(() => useTokenValue('does-not-exist'));

    expect(result.current).toBe('');
  });
});
