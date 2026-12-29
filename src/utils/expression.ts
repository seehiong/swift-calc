// src/utils/expression.ts

/**
 * Pure expression-transform helpers for the scientific calculator.
 *
 * These convert the calculator's display syntax (π, sin⁻¹, x!, DEG angles)
 * into a mathjs-evaluable string. Kept free of React so the conversion rules
 * can be unit-tested directly rather than only through the UI.
 */

export type AngleMode = 'DEG' | 'RAD';

const FORWARD_TRIG = ['sin', 'cos'] as const;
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

  // Pass the original angle to the pole check. Leave atan untouched.
  out = out.replace(/(?<![a-zA-Z])tan\(/g, angleMode === 'DEG' ? 'tanDegrees(' : 'tanRadians(');
  if (angleMode === 'DEG') {
    // Inverse first: its argument is a plain ratio and must not be treated as
    // an angle by the forward pass. Inverse trig returns an angle, so convert
    // the result radians -> degrees.
    out = transformCalls(out, INVERSE_TRIG, (fn, arg) => `(${fn}(${arg}) * 180 / pi)`);
    // Forward trig takes an angle: convert the argument degrees -> radians.
    out = transformCalls(out, FORWARD_TRIG, (fn, arg) => `${fn}((${arg}) * pi / 180)`);
  }

  return out;
}
