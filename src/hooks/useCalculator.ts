// src/hooks/useCalculator.ts

import { useState, useCallback, useRef, type SetStateAction } from 'react';
import { evaluate } from '../utils/mathjs';
import { bignumber, decimalSum, formatResult, parseOperand, stripGroupSeparators } from '../utils/numbers';
import { CalculationHistory, CalculatorMode, HistoryRecorder } from '../types/calculator';

// Editable text (including unfinished decimals) and evaluated numbers have
// different lifetimes. Only format a number when presenting it to the user.
type Entry = string | number;
const displayText = (entry: Entry) => typeof entry === 'number' ? formatResult(entry) : entry;

function useEntry() {
  const [entry, setEntry] = useState<Entry>('0');
  const setText = useCallback((next: SetStateAction<string>) => {
    setEntry(previous => typeof next === 'function' ? next(displayText(previous)) : next);
  }, []);
  return { entry, setEntry, setText };
}

function evaluateEntry(expression: string): Entry {
  try {
    const result = decimalSum(expression) ?? evaluate(stripGroupSeparators(expression));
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
    const value = item.value ?? parseOperand(item.result);
    if (value === undefined || !Number.isFinite(value)) return;
    setEntry(value);
    // Two clicks on the same number must both reset local input state.
    setRecallVersion(previous => previous + 1);
  }, [setEntry]);

  const changeMode = useCallback((next: CalculatorMode) => {
    if (next === mode) return;
    // Only numeric operands are portable. Never reinterpret another
    // calculator's pending functions, angle units or incomplete expressions.
    setEntry(previous => typeof previous === 'number' ? previous : parseOperand(previous) ?? '0');
    setMode(next);
  }, [mode, setEntry]);

  const calculate = useCallback((expression: string, output: 'display' | 'operand' = 'display') => {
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
    const value = typeof entry === 'number' ? entry : parseOperand(entry);
    if (value === undefined) return;
    setMemory(previous => {
      const next = previous.plus(direction * value);
      return Number.isFinite(next.toNumber()) ? next : previous;
    });
  }, [entry]);

  const memoryAdd = useCallback(() => updateMemory(1), [updateMemory]);
  const memorySubtract = useCallback(() => updateMemory(-1), [updateMemory]);

  const memoryRecall = useCallback(() => {
    setEntry(memory.toString());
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
    memory: memory.toNumber(),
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
