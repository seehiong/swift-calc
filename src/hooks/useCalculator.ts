// src/hooks/useCalculator.ts

import { useState, useCallback, useRef, type SetStateAction } from 'react';
import type { BigNumber } from 'mathjs';
import { evaluate } from '../utils/mathjs';
import { bignumber, evaluateDecimal, formatResult, parseDecimalOperand, stripGroupSeparators } from '../utils/numbers';
import { CalculationHistory, CalculatorMode, HistoryRecorder } from '../types/calculator';

// Editable text (including unfinished decimals) and evaluated numbers have
// different lifetimes. Only format a number when presenting it to the user.
type Entry = string | number | BigNumber;

// Keep the original unary signature for callbacks such as Array.map.
interface Calculate {
  (expression: string): string;
  (expression: string, output?: 'display' | 'operand'): string;
}

const displayText = (entry: Entry) => typeof entry === 'string' ? entry : formatResult(entry);

function useEntry() {
  const [entry, setEntry] = useState<Entry>('0');
  const setText = useCallback((next: SetStateAction<string>) => {
    setEntry(previous => {
      const text = typeof next === 'function' ? next(displayText(previous)) : next;
      // A sign toggle on a computed decimal keeps its display formatting.
      // Typing "0" must not negate a zero transferred from another mode.
      if (typeof previous === 'object' && !previous.isZero() && text === previous.negated().toString()) {
        return previous.negated();
      }
      return text;
    });
  }, []);
  return { entry, setEntry, setText };
}

function evaluateEntry(expression: string): Entry {
  try {
    const input = stripGroupSeparators(expression);
    const decimal = evaluateDecimal(input);
    if (decimal) {
      const value = decimal.toNumber();
      if (!Number.isFinite(value)) return 'Error';
      return value === 0 ? 0 : decimal;
    }
    const result = evaluate(input);
    if (typeof result !== 'number') return String(result);
    return Number.isFinite(result) ? result : 'Error';
  } catch {
    return 'Error';
  }
}

export const useCalculator = () => {
  const { entry, setEntry, setText: setDisplay } = useEntry();
  const { entry: answer, setEntry: setAnswer, setText: setLastResult } = useEntry();
  const [memory, setMemory] = useState(() => bignumber(0));
  const [history, setHistory] = useState<CalculationHistory[]>([]);
  const nextHistoryId = useRef(0);
  const [recallVersion, setRecallVersion] = useState(0);
  const [mode, setMode] = useState<CalculatorMode>('standard');
  const [isDarkMode, setIsDarkMode] = useState(false);

  const addToHistory = useCallback<HistoryRecorder>((expression, result, details) => {
    const newEntry: CalculationHistory = {
      id: String(++nextHistoryId.current),
      expression,
      result,
      ...details,
      timestamp: new Date(),
      mode,
    };
    setHistory(prev => [newEntry, ...prev.slice(0, 49)]); // Keep last 50 entries
  }, [mode]);

  const recallHistoryItem = useCallback((item: CalculationHistory) => {
    const decimal = parseDecimalOperand(item.operand ?? item.result);
    const value = item.value ?? decimal?.toNumber();
    if (value === undefined || !Number.isFinite(value)) return;
    setEntry(decimal?.toNumber() === value ? decimal : value);
    // Two clicks on the same number must both reset local input state.
    setRecallVersion(previous => previous + 1);
  }, [setEntry]);

  const changeMode = useCallback((next: CalculatorMode) => {
    if (next === mode) return;
    // Only numeric operands are portable. Never reinterpret another
    // calculator's pending functions, angle units or incomplete expressions.
    setEntry(previous => typeof previous === 'string' ? parseDecimalOperand(previous) ?? '0' : previous);
    setMode(next);
  }, [mode, setEntry]);

  const calculate = useCallback<Calculate>((expression: string, output: 'display' | 'operand' = 'display') => {
    const result = evaluateEntry(expression);
    setEntry(result);
    if (result !== 'Error') setAnswer(result);
    return output === 'operand' ? String(result) : displayText(result);
  }, [setEntry, setAnswer]);

  // Calculate function that doesn't add to history (for manual history control)
  const calculateOnly = useCallback((expression: string) => {
    return displayText(evaluateEntry(expression));
  }, []);

  const clearDisplay = useCallback(() => {
    setEntry('0');
  }, [setEntry]);

  const clearAll = useCallback(() => {
    setEntry('0');
  }, [setEntry]);

  const updateMemory = useCallback((direction: 1 | -1) => {
    const value = typeof entry === 'string' ? parseDecimalOperand(entry) : entry;
    if (value === undefined) return;
    setMemory(previous => {
      const next = direction === 1 ? previous.plus(value) : previous.minus(value);
      const numeric = next.toNumber();
      if (!Number.isFinite(numeric)) return previous;
      return numeric === 0 ? bignumber(0) : next;
    });
  }, [entry]);

  const memoryAdd = useCallback(() => updateMemory(1), [updateMemory]);
  const memorySubtract = useCallback(() => updateMemory(-1), [updateMemory]);

  const memoryRecall = useCallback(() => {
    setEntry(memory.eq(memory.toNumber()) ? memory.toString() : memory);
  }, [memory, setEntry]);

  const memoryClear = useCallback(() => {
    setMemory(bignumber(0));
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  const toggleDarkMode = useCallback(() => {
    setIsDarkMode(prev => !prev);
  }, []);

  const recallLastResult = useCallback(() => {
    setEntry(answer);
  }, [answer, setEntry]);

  return {
    display: displayText(entry),
    operand: String(entry),
    setDisplay,
    // Keep the numeric API for existing consumers and preserve the display
    // digits separately when the balance cannot round-trip through Number.
    memory: memory.toNumber(),
    memoryText: memory.eq(memory.toNumber()) ? undefined : formatResult(memory),
    history,
    mode,
    setMode,
    changeMode,
    isDarkMode,
    lastResult: displayText(answer),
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
    recallHistoryItem,
    recallVersion,
    clearHistory,
    recallLastResult,
  };
};
