// src/utils/expression.ts

/**
 * Pure expression-transform helpers for the scientific calculator.
 *
 * These convert the calculator's display syntax (π, sin⁻¹, x!, DEG angles)
 * into a mathjs-evaluable string. Kept free of React so the conversion rules
 * can be unit-tested directly rather than only through the UI.
 */

import type { BigNumber } from 'mathjs';
import { evaluate } from './mathjs';
import { bignumber, evaluateDecimal } from './numbers';

export type AngleMode = 'DEG' | 'RAD';

const FORWARD_TRIG = ['sin', 'cos', 'tan'] as const;
const INVERSE_TRIG = ['asin', 'acos', 'atan'] as const;

/**
 * Index of the ')' matching the '(' at `openIdx`, or -1 if unbalanced.
 */
function matchingParen(src: string, openIdx: number): number {
  let depth = 0;
  for (let i = openIdx; i < src.length; i++) {
    if (src[i] === '(') depth++;
    else if (src[i] === ')') {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/**
 * Rewrite every call to one of `names`, recursing into each argument first so
 * nested calls are converted innermost-out and never double-wrapped.
 *
 * A regex cannot do this: arguments may contain balanced parentheses, as in
 * sin((5 + 3) * 2), which a non-recursive pattern truncates at the first ')'.
 */
function transformCalls(
  expr: string,
  names: readonly string[],
  wrap: (fn: string, arg: string) => string,
): string {
  // The lookbehind stops `sin` from matching inside `asin`: \b does not apply
  // between two word characters, so `\bsin\(` happily matches "a|sin(".
  // Sticky matching against the whole string keeps the preceding character
  // visible to the lookbehind, which slicing would discard.
  const pattern = new RegExp(`(?<![a-zA-Z])(${names.join('|')})\\(`, 'y');
  let out = expr;
  let i = 0;

  while (i < out.length) {
    pattern.lastIndex = i;
    const match = pattern.exec(out);
    if (match) {
      const fn = match[1];
      const openIdx = i + match[0].length - 1;
      const closeIdx = matchingParen(out, openIdx);
      if (closeIdx !== -1) {
        const arg = out.slice(openIdx + 1, closeIdx);
        const replacement = wrap(fn, transformCalls(arg, names, wrap));
        out = out.slice(0, i) + replacement + out.slice(closeIdx + 1);
        i += replacement.length;
        continue;
      }
    }
    i++;
  }

  return out;
}

// Recognize exact multiples in radians only. An epsilon around a pole would discard
// legitimate inputs, including the immediately adjacent floating-point values.
function exactDegrees(angle: number, mode: AngleMode): number | undefined {
  if (mode === 'DEG') return angle % 360;
  for (const step of [30, 45]) {
    const radians = step * Math.PI / 180;
    const count = Math.round(angle / radians);
    if (Number.isSafeInteger(count) && angle === count * radians) {
      return (count % (360 / step)) * step;
    }
  }
}

// Keep the signed distance to the nearest zero or pole in decimal form.
// Only the small angle in the emitted Math.js expression needs a Number.
function tangentDegrees(angle: BigNumber): string {
  let reduced = angle.mod(180);
  if (reduced.gt(90)) reduced = reduced.minus(180);
  if (reduced.lt(-90)) reduced = reduced.plus(180);

  const magnitude = reduced.abs();
  if (magnitude.eq(90)) return 'NaN';
  if (reduced.isZero()) return '0';
  if (magnitude.eq(45)) return reduced.isNegative() ? '(-1)' : '1';
  if (magnitude.gt(45)) {
    const offset = bignumber(reduced.isNegative() ? -90 : 90).minus(reduced);
    return `(1 / tan((${offset}) * pi / 180))`;
  }
  return `tan((${reduced}) * pi / 180)`;
}

function forwardTrig(fn: string, arg: string, mode: AngleMode): string {
  const ordinary = mode === 'RAD' ? `${fn}(${arg})` : `${fn}((${arg}) * pi / 180)`;
  let degrees: number | undefined;
  try {
    const decimal = evaluateDecimal(arg);
    if (fn === 'tan' && mode === 'DEG' && decimal) return tangentDegrees(decimal);
    degrees = exactDegrees(decimal?.toNumber() ?? evaluate(arg), mode);
  } catch {
    // Let the caller's evaluator handle incomplete or symbolic arguments.
    return ordinary;
  }
  if (degrees === undefined) return ordinary;

  if (fn === 'tan') return tangentDegrees(bignumber(degrees));

  // The rational values of sine and cosine at multiples of 30 degrees.
  // Leave irrational values to the normal evaluator.
  if (degrees % 30 === 0) {
    const index = (degrees / 30 + (fn === 'cos' ? 3 : 0) + 12) % 12;
    const value = [0, 0.5, undefined, 1, undefined, 0.5, 0, -0.5, undefined, -1, undefined, -0.5][index];
    if (value !== undefined) return `(${value})`;
  }
  return ordinary;
}

/** Make the scope of the angle tag explicit for a compound percentage base. */
export function tagPercentageBase(label: string, mode: AngleMode): string {
  const singleCall = /^(sin|cos|tan)(⁻¹)?\(/.test(label)
    && matchingParen(label, label.indexOf('(')) === label.length - 1;
  return `${singleCall ? label : '(' + label + ')'} [${mode}]`;
}

/** Append the ')' needed to balance `openParenCount` unclosed groups. */
export function autoCloseParens(expression: string, openParenCount: number): string {
  return openParenCount > 0 ? expression + ')'.repeat(openParenCount) : expression;
}

/**
 * Convert display syntax to mathjs syntax and apply angle-mode conversions.
 */
export function toMathJs(expression: string, angleMode: AngleMode = 'DEG'): string {
  // Scientific notation: the EXP button enters an uppercase E between digits
  // (2E5), following the TI/Casio convention that keeps the exponent token
  // distinct from the constant e. Expand it to an explicit power of ten so
  // mathjs never has to guess which "e" was meant -- it parses 2e5 and 2E5
  // identically, so the two would otherwise collide.
  let out = expression.replace(/(\d+(?:\.\d*)?|\.\d+)E(-?\d+)(?![\d.E])/g,
    (token, mantissa: string, exponent: string) => {
      // Parse the literal in one step if expanding it would lose precision
      // or underflow the scale factor (5E-324 is representable, 10^-324 isn't).
      const expanded = Number(mantissa) * 10 ** Number(exponent);
      return expanded === Number(token) ? `(${mantissa} * 10^(${exponent}))` : `(${token.toLowerCase()})`;
    });
  // A leftover EXP token must not become Math.js's Euler constant or
  // implicit multiplication by the fractional part of an exponent.
  if (out.includes('E')) return 'NaN';

  out = out.replace(/π/g, 'pi');

  out = out
    .replace(/\blog\(/g, 'log10(') // log button is base-10
    .replace(/\bln\(/g, 'log(') // ln button is natural log
    .replace(/cos⁻¹\(/g, 'acos(')
    .replace(/sin⁻¹\(/g, 'asin(')
    .replace(/tan⁻¹\(/g, 'atan(')
    .replace(/10\^\(/g, 'pow(10, ')
    .replace(/e\^\(/g, 'exp(')
    // Decimals included: /(\d+)!/ turns "3.5!" into "3.factorial(5)".
    .replace(/(\d+(?:\.\d+)?)!/g, 'factorial($1)');

  if (angleMode === 'DEG') {
    // Inverse first: its argument is a plain ratio and must not be treated as
    // an angle by the forward pass. Inverse trig returns an angle, so convert
    // the result radians -> degrees.
    out = transformCalls(out, INVERSE_TRIG, (fn, arg) => `(${fn}(${arg}) * 180 / pi)`);
  }
  return transformCalls(out, FORWARD_TRIG, (fn, arg) => forwardTrig(fn, arg, angleMode));
}
