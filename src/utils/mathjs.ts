// src/utils/mathjs.ts

// The number-only build drops BigNumber/Complex/matrix support, which this
// calculator does not use, for roughly a third of the bundle size. It also
// keeps out-of-domain input real: asin(2) and sqrt(-4) are NaN, matching the
// predictable setting below rather than returning a complex number.
import { create, all } from 'mathjs/number';
import type { MathNode } from 'mathjs';

/**
 * Shared mathjs instance for the whole app.
 *
 * `predictable: true` keeps output types tied to input types, so out-of-domain
 * input returns NaN instead of extending into the complex plane: asin(2) is
 * NaN rather than 1.5708 - 1.3170i, and sqrt(-4) is NaN rather than 2i.
 *
 * This matches what physical scientific calculators do — TI reports
 * ERR:DOMAIN, Casio reports Math ERROR — and lets callers surface a plain
 * "Error" rather than showing users an imaginary number they did not ask for.
 * Valid calculations are unaffected.
 */
const math = create(all, { predictable: true });

// Check the angle before conversion. A tolerance around cos(x) = 0 would
// also reject the nearest representable angles on either side of a pole.
math.import({
  tanDegrees(angle: number) {
    const reduced = angle % 180;
    if (Math.abs(reduced) === 90) return NaN;
    // Near a pole, convert the small offset instead of rounding to pi/2.
    if (Math.abs(reduced) > 45 && Math.abs(reduced) < 135) {
      const offset = Math.sign(reduced) * 90 - reduced;
      return 1 / Math.tan(offset * Math.PI / 180);
    }
    return Math.tan(reduced * Math.PI / 180);
  },
  tanRadians(angle: number) {
    const quarterTurns = Math.round(angle / (Math.PI / 2));
    if (Math.abs(quarterTurns % 2) === 1 && angle === quarterTurns * (Math.PI / 2)) return NaN;
    return Math.tan(angle);
  },
});

export const evaluate = math.evaluate.bind(math);

/** Compile once per graph series. Each sample supplies its own numeric x. */
export function compileGraphExpression(expression: string) {
  const tree = math.parse(expression);
  // The graph also accepts x(...), xx and xsin(...). Math.js reads these
  // as a call or a single identifier. Never split a known Math.js name.
  const products = new Map<string, string>();
  tree.traverse((node, path) => {
    if (!math.isSymbolNode(node) || (node.name === 'x' && path !== 'fn')) return;
    let name = node.name;
    let factors = '';
    while (name.startsWith('x') && !(name in math)) {
      factors += '(x)';
      name = name.slice(1);
    }
    if (factors && (!name || name in math)) products.set(node.name, factors + name);
  });
  if (!products.size) return tree.compile();

  // Let the parser handle implicit multiplication and precedence again,
  // so x(x+1)^2 means x times the square of (x+1).
  return math.compile(tree.toString({
    handler: (node: MathNode) => math.isSymbolNode(node) ? products.get(node.name) : undefined,
  }));
}
