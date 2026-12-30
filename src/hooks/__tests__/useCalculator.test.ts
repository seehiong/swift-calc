// src/hooks/__tests__/useCalculator.test.ts

import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useCalculator } from '../useCalculator';

describe('useCalculator - calculation history', () => {
  it('BUG-19 keeps the 50 newest records with distinct identifiers', () => {
    const { result } = renderHook(() => useCalculator());
    act(() => {
      for (let i = 0; i < 51; i++) result.current.addToHistory(i + ' + 1', String(i + 1));
    });
    const history = result.current.history;
    expect(history).toHaveLength(50);
    expect(history[0].result).toBe('51');
    expect(history[49].result).toBe('2');
    expect(new Set(history.map(item => item.id)).size).toBe(50);
  });

  it('BUG-19 does not record evaluations without a completed user calculation', () => {
    const { result } = renderHook(() => useCalculator());
    act(() => {
      result.current.calculateOnly('2 + 3');
      result.current.calculate('2 + 3', 'operand');
    });
    expect(result.current.history).toHaveLength(0);
  });

  it('BUG-22 recalls a legacy record with only a grouped result string', () => {
    const { result } = renderHook(() => useCalculator());
    act(() => { result.current.addToHistory('999 + 1.25', '1,000.25'); });
    act(() => { result.current.recallHistoryItem(result.current.history[0]); });
    expect(result.current.operand).toBe('1000.25');
    expect(result.current.display).toBe('1,000.25');
  });
});

describe('useCalculator - memory and small values', () => {
  it.each([
    ['9,007,199,254,740,993', '9007199254740992', '1'],
    ['-9007199254740992', '-9007199254740993', '1'],
    ['1.00000000000000000001', '1', '1e-20'],
    ['1', '0.99999999999999999999', '1e-20'],
    ['5e-324', '0', '5e-324'],
  ])('M1 accumulates %s minus %s and recalls the difference', (first, second, difference) => {
    const { result } = renderHook(() => useCalculator());
    act(() => result.current.setDisplay(first));
    act(() => result.current.memoryAdd());
    act(() => result.current.setDisplay(second));
    act(() => result.current.memorySubtract());
    act(() => result.current.memoryRecall());
    expect(result.current.operand).toBe(difference);
    expect(typeof result.current.memory).toBe('number');
    act(() => result.current.memoryClear());
    act(() => result.current.memoryRecall());
    expect(result.current.operand).toBe('0');
  });

  it('M1 keeps the original ungrouped digits through recall and a second deposit', () => {
    const { result } = renderHook(() => useCalculator());
    act(() => result.current.setDisplay('9,007,199,254,740,993.25'));
    act(() => result.current.memoryAdd());
    act(() => result.current.clearDisplay());
    act(() => result.current.memoryRecall());
    expect(result.current.operand).toBe('9007199254740993.25');
    expect(result.current.display).toBe('9,007,199,254,740,993.25');
    act(() => result.current.memoryAdd());
    act(() => result.current.memoryRecall());
    expect(result.current.operand).toBe('18014398509481986.5');
  });

  it('BUG-01 subtracts an entire negative grouped decimal', () => {
    const { result } = renderHook(() => useCalculator());
    act(() => { result.current.setDisplay('-1,234,567.25'); });
    act(() => { result.current.memorySubtract(); });
    expect(result.current.memory).toBe(1234567.25);
  });

  it.each(['Error', 'Infinity', '12abc', '1,23'])('BUG-03 ignores invalid memory operand %s', value => {
    const { result } = renderHook(() => useCalculator());
    act(() => { result.current.setDisplay('7'); });
    act(() => { result.current.memoryAdd(); });
    act(() => { result.current.setDisplay(value); });
    act(() => { result.current.memorySubtract(); });
    expect(result.current.memory).toBe(7);
  });

  it('BUG-03 keeps the previous finite balance if adding would overflow', () => {
    const { result } = renderHook(() => useCalculator());
    act(() => { result.current.setDisplay('1e308'); });
    act(() => { result.current.memoryAdd(); });
    act(() => { result.current.memoryAdd(); });
    expect(result.current.memory).toBe(1e308);
  });

  it('BUG-04 keeps a decimal difference smaller than the display precision', () => {
    const { result } = renderHook(() => useCalculator());
    expect(Number(result.current.calculateOnly('0.30000000000000004-0.3'))).toBe(4e-17);
  });

  it.each(['-1e-12', '1e-30', '1.23456789e-8'])('BUG-05 preserves small result %s', value => {
    const { result } = renderHook(() => useCalculator());
    expect(Number(result.current.calculateOnly(value))).toBe(Number(value));
  });

  it('BUG-06 preserves a genuine tiny balance through addition and subtraction', () => {
    const { result } = renderHook(() => useCalculator());
    act(() => { result.current.setDisplay('1e-20'); });
    act(() => { result.current.memoryAdd(); });
    act(() => { result.current.setDisplay('1'); });
    act(() => { result.current.memoryAdd(); });
    act(() => { result.current.memorySubtract(); });
    expect(result.current.memory).toBe(1e-20);
    act(() => { result.current.memoryClear(); });
    expect(result.current.memory).toBe(0);
  });
});

describe('useCalculator - result formatting', () => {
  it('R7 accepts calculate as an Array.map callback', () => {
    const { result } = renderHook(() => useCalculator());
    act(() => {
      expect(['1+1', '2+2'].map(result.current.calculate)).toEqual(['2', '4']);
    });
  });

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
