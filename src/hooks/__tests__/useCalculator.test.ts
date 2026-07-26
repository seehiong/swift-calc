// src/hooks/__tests__/useCalculator.test.ts

import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useCalculator } from '../useCalculator';

describe('useCalculator - result formatting', () => {
  it('groups large integers with commas', () => {
    const { result } = renderHook(() => useCalculator());
    act(() => {
      result.current.calculate('1000 * 1000');
    });
    expect(result.current.display).toBe('1,000,000');
  });

  // Regression: results are fed back into the next expression, and mathjs
  // reads a comma as an argument separator, so "1,000,000 + 1" threw.
  it('re-evaluates a comma-grouped result without error', () => {
    const { result } = renderHook(() => useCalculator());
    let out = '';
    act(() => {
      out = result.current.calculate('1,000,000 + 1');
    });
    expect(out).toBe('1,000,001');
  });

  it('handles several grouped operands in one expression', () => {
    const { result } = renderHook(() => useCalculator());
    let out = '';
    act(() => {
      out = result.current.calculate('1,000,000 + 2,500,000');
    });
    expect(out).toBe('3,500,000');
  });

  it('strips separators from a grouped decimal', () => {
    const { result } = renderHook(() => useCalculator());
    let out = '';
    act(() => {
      out = result.current.calculate('12,345.5 + 1');
    });
    expect(out).toBe('12,346.5');
  });

  // Regression: toLocaleString() defaults to 3 fraction digits, which silently
  // discarded the precision that toFixed(8) had just preserved.
  it('keeps decimal precision beyond three places', () => {
    const { result } = renderHook(() => useCalculator());
    act(() => {
      result.current.calculate('1/3');
    });
    expect(result.current.display).toBe('0.33333333');
  });

  it('keeps precision for small magnitudes', () => {
    const { result } = renderHook(() => useCalculator());
    act(() => {
      result.current.calculate('0.00012345 * 1');
    });
    expect(result.current.display).toBe('0.00012345');
  });

  it('reports non-finite results as Error', () => {
    const { result } = renderHook(() => useCalculator());
    let out = '';
    act(() => {
      out = result.current.calculate('1/0');
    });
    expect(out).toBe('Error');
  });

  it('does not overwrite the recallable answer with an error', () => {
    const { result } = renderHook(() => useCalculator());
    act(() => {
      result.current.calculate('6 * 7');
    });
    act(() => {
      result.current.calculate('1/0');
    });
    act(() => {
      result.current.recallLastResult();
    });
    expect(result.current.display).toBe('42');
  });

  it('calculateOnly returns a result without touching the display', () => {
    const { result } = renderHook(() => useCalculator());
    let out = '';
    act(() => {
      out = result.current.calculateOnly('2 + 2');
    });
    expect(out).toBe('4');
    expect(result.current.display).toBe('0');
  });
});
