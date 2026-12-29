// src/hooks/useCalculator.ts

import { useState, useCallback, type SetStateAction } from 'react';
import { evaluate } from '../utils/mathjs';
import { bignumber, decimalSum, formatResult, parseOperand, stripGroupSeparators } from '../utils/numbers';
import { CalculationHistory, CalculatorMode } from '../types/calculator';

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
    clearHistory,
    recallLastResult,
  };
};
