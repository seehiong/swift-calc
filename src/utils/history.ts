import type { CalculationHistory, HistoryRecorder } from '../types/calculator';
import { formatResult, parseDecimalOperand } from './numbers';

/** Record the result of the actual evaluation, without evaluating the label again. */
export function recordCalculation(
  record: HistoryRecorder | undefined,
  expression: string,
  result: string,
  angleMode?: CalculationHistory['angleMode'],
) {
  if (!record) return;
  const decimal = parseDecimalOperand(result);
  if (!decimal) return;
  const value = decimal.toNumber();
  const operand = result === String(value) ? undefined : result;
  record(expression, formatResult(decimal), { value, operand, angleMode });
}
