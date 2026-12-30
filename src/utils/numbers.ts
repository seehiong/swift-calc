import {
  absDependencies, addDependencies, bignumberDependencies, type BigNumber, create, divideDependencies,
  evaluateDependencies, multiplyDependencies, powDependencies, sqrtDependencies,
  subtractDependencies, unaryMinusDependencies, unaryPlusDependencies,
} from 'mathjs';

// Decimal arithmetic can span 10^308 down to 10^-324 during cancellation.
// Keep the same precision when parsing a previous calculation's raw operand.
const decimalMath = create({
  ...bignumberDependencies, ...evaluateDependencies, ...addDependencies, ...subtractDependencies,
  ...multiplyDependencies, ...divideDependencies, ...unaryMinusDependencies, ...unaryPlusDependencies,
  ...absDependencies, ...sqrtDependencies, ...powDependencies,
}, { number: 'BigNumber', precision: 308 + 324 + 1, predictable: true });

export const { bignumber } = decimalMath;

// Restrict the decimal evaluator to arithmetic and numeric calculator keys.
// General Math.js expressions (including constants and trig) use mathjs/number.
export function evaluateDecimal(expression: string) {
  if (!/^(?:[\d.\s()+*/^,-]|(?<=[\d.])[eE](?=[+-]?\d)|abs|sqrt|pow)+$/.test(expression)) return;
  const result = decimalMath.evaluate(expression);
  return decimalMath.isBigNumber(result) ? result : undefined;
}

// Only remove grouping commas, leaving argument separators such as pow(10, 3).
export const stripGroupSeparators = (expression: string): string =>
  expression.replace(/(\d),(?=\d{3}(\D|$))/g, '$1');

const decimal = /[+-]?(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/;
const singleNumber = new RegExp(`^${decimal.source}$`);

/** Accept a complete decimal operand, never a numeric prefix of an error or expression. */
export function parseOperand(text: string): number | undefined {
  if (!singleNumber.test(text)) return;
  const number = Number(text.replace(/,/g, ''));
  return Number.isFinite(number) ? number : undefined;
}

/** Validate editable input before constructing the decimal from its original digits. */
export function parseDecimalOperand(text: string): BigNumber | undefined {
  if (!singleNumber.test(text)) return;
  const value = bignumber(text.replace(/,/g, ''));
  return Number.isFinite(value.toNumber()) ? value : undefined;
}

export function formatResult(value: number | BigNumber): string {
  if (typeof value !== 'number') {
    // Converting an integer above 2^53 to Number can change its displayed digits.
    if (value.abs().gte(1e-7)) {
      const [whole, fraction] = value.toDecimalPlaces(8).toFixed().split('.');
      const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      return fraction ? grouped + '.' + fraction : grouped;
    }
    value = value.toNumber();
  }
  if (!Number.isFinite(value)) return 'Error';
  // Use the round-trippable representation for small values that have too
  // few significant digits at the usual eight decimal places.
  if (value !== 0 && Math.abs(value) < 1e-7) return value.toString();
  return value.toLocaleString('en-US', { maximumFractionDigits: 8 });
}

export function percentValue(value: BigNumber, base: BigNumber = bignumber(1)): string {
  return value.div(100).times(base).toString();
}
