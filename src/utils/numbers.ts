import { bignumberDependencies, create } from 'mathjs';

// Keep decimal arithmetic local to numeric operands. The expression evaluator
// still uses mathjs/number. Summing finite JS values can span decimal places
// from 10^308 down to 10^-324, including after cancellation in memory.
export const { bignumber } = create(bignumberDependencies, { precision: 308 + 324 + 1 });

// Only remove grouping commas, leaving argument separators such as pow(10, 3).
export const stripGroupSeparators = (expression: string): string =>
  expression.replace(/(\d),(?=\d{3}(\D|$))/g, '$1');

const decimal = /[+-]?(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/;
const singleNumber = new RegExp(`^${decimal.source}$`);
const sum = new RegExp(`^(${decimal.source})\\s*([+-])\\s*(${decimal.source})$`);

/** Accept a complete decimal operand, never a numeric prefix of an error or expression. */
export function parseOperand(text: string): number | undefined {
  if (!singleNumber.test(text)) return;
  const number = Number(text.replace(/,/g, ''));
  return Number.isFinite(number) ? number : undefined;
}

// Use decimal addition for a single sum/difference so binary residue cannot
// become a new operand (e.g. storing 0.1 + 0.2 in memory, then subtracting 0.3).
export function decimalSum(expression: string): number | undefined {
  const match = sum.exec(expression.trim());
  if (!match) return;
  const [, first, operator, second] = match;
  const left = parseOperand(first);
  const right = parseOperand(second);
  if (left === undefined || right === undefined) return;
  return bignumber(left).plus(operator === '+' ? right : -right).toNumber();
}

export function formatResult(value: number): string {
  if (!Number.isFinite(value)) return 'Error';
  // Use the round-trippable representation for small values that have too
  // few significant digits at the usual eight decimal places.
  if (value !== 0 && Math.abs(value) < 1e-7) return value.toString();
  return value.toLocaleString('en-US', { maximumFractionDigits: 8 });
}

export function percentageOf(value: number, expression: string): string {
  const parts = expression.trim().split(' ');
  const operator = parts[parts.length - 1];
  const base = parseOperand(parts[0]);
  const relative = (operator === '+' || operator === '-') && base !== undefined;
  return percentValue(value, relative ? base : 1);
}

export function percentValue(value: number, base = 1): string {
  return bignumber(value).div(100).times(base).toNumber().toString();
}
