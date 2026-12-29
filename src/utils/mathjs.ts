// src/utils/mathjs.ts

// General expressions and graph samples use real numbers. Decimal
// arithmetic is handled separately in numbers.ts.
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

export const evaluate = math.evaluate.bind(math);

/** Compile once per graph series. Each sample supplies its own numeric x. */
export function compileGraphExpression(expression: string) {
  // Split a trailing coefficient before parsing. Otherwise x0.5 becomes
  // the identifier x0 followed by .5, losing the original number.
  const tree = math.parse(expression.replace(/(?<![a-zA-Z_])x(?=\d)/g, '(x)'));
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
