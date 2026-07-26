// src/hooks/useCalculator.ts

import { useState, useCallback } from 'react';
import { evaluate } from '../utils/mathjs';
import { CalculationHistory, CalculatorMode } from '../types/calculator';

/**
 * Format an evaluation result for the display, or return 'Error' when the
 * result is not a real, finite number.
 *
 * Out-of-domain input (asin(2), sqrt(-4)) evaluates to NaN because the shared
 * mathjs instance runs with predictable: true, and division by zero gives
 * Infinity. Physical calculators report both as an error rather than showing
 * NaN, Infinity, or an imaginary number.
 */
/**
 * Strip the group separators that formatResult adds for readability.
 *
 * Results are fed back into the next expression ("1,000,000 + 1"), and mathjs
 * reads a comma as an argument separator, so it would fail to parse. Digits
 * are only unwrapped when a comma sits between them, leaving list syntax such
 * as [1, 2] untouched.
 */
const stripGroupSeparators = (expression: string): string =>
  expression.replace(/(\d),(?=\d{3}(\D|$))/g, '$1');

const formatResult = (result: unknown): string => {
  if (typeof result === 'number') {
    if (!Number.isFinite(result)) {
      return 'Error';
    }
    if (Number.isInteger(result)) {
      // Format integers with commas for readability
      return result.toLocaleString('en-US');
    }
    // Format decimals, remove trailing zeros, then add commas
    const formatted = result.toFixed(8).replace(/\.?0+$/, '');
    return parseFloat(formatted).toLocaleString('en-US', { maximumFractionDigits: 8 });
  }

  // Non-numeric results (units, matrices) are shown as mathjs renders them.
  return String(result);
};

export const useCalculator = () => {
  const [display, setDisplay] = useState('0');
  const [memory, setMemory] = useState(0);
  const [lastResult, setLastResult] = useState('0');
  const [history, setHistory] = useState<CalculationHistory[]>([]);
  const [mode, setMode] = useState<CalculatorMode>('standard');
  const [isDarkMode, setIsDarkMode] = useState(false);

  const addToHistory = useCallback((expression: string, result: string) => {
    const newEntry: CalculationHistory = {
      id: Date.now().toString(),
      expression,
      result,
      timestamp: new Date(),
      mode,
    };
    setHistory(prev => [newEntry, ...prev.slice(0, 49)]); // Keep last 50 entries
  }, [mode]);

  // Calculate function that automatically adds to history (for simple calculations)
  const calculate = useCallback((expression: string) => {
    try {
      const resultStr = formatResult(evaluate(stripGroupSeparators(expression)));

      setDisplay(resultStr);
      // Keep the previous answer recallable via Ans instead of storing 'Error'.
      if (resultStr !== 'Error') {
        setLastResult(resultStr);
      }
      return resultStr;
    } catch {
      setDisplay('Error');
      return 'Error';
    }
  }, []);

  // Calculate function that doesn't add to history (for manual history control)
  const calculateOnly = useCallback((expression: string) => {
    try {
      return formatResult(evaluate(stripGroupSeparators(expression)));
    } catch {
      return 'Error';
    }
  }, []);

  const clearDisplay = useCallback(() => {
    setDisplay('0');
  }, []);

  const clearAll = useCallback(() => {
    setDisplay('0');
  }, []);

  const memoryAdd = useCallback(() => {
    setMemory(prev => prev + parseFloat(display || '0'));
  }, [display]);

  const memorySubtract = useCallback(() => {
    setMemory(prev => prev - parseFloat(display || '0'));
  }, [display]);

  const memoryRecall = useCallback(() => {
    setDisplay(memory.toString());
  }, [memory]);

  const memoryClear = useCallback(() => {
    setMemory(0);
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  const toggleDarkMode = useCallback(() => {
    setIsDarkMode(prev => !prev);
  }, []);

  const recallLastResult = useCallback(() => {
    setDisplay(lastResult);
  }, [lastResult]);

  return {
    display,
    setDisplay,
    memory,
    history,
    mode,
    setMode,
    isDarkMode,
    lastResult,
    setLastResult,
    calculate,
    calculateOnly,
    clearDisplay,
    clearAll,
    memoryAdd,
    memorySubtract,
    memoryRecall,
    memoryClear,
    toggleDarkMode,
    addToHistory,
    clearHistory,
    recallLastResult,
  };
};