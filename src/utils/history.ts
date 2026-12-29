import type { CalculationHistory, HistoryRecorder } from '../types/calculator';
import { formatResult, parseOperand } from './numbers';

/** Record the result of the actual evaluation, without evaluating the label again. */
export function recordCalculation(
  record: HistoryRecorder | undefined,
  expression: string,
  result: string,
  angleMode?: CalculationHistory['angleMode'],
) {
  const value = parseOperand(result);
  if (record && value !== undefined) {
    record(expression, formatResult(value), { value, angleMode });
  }
}
