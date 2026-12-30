// src/utils/__tests__/expression.test.ts

import { describe, it, expect } from 'vitest';
import { evaluate } from '../mathjs';
import { evaluate as externalEvaluate } from 'mathjs/number';
import { autoCloseParens, toMathJs } from '../expression';

/** Transform then evaluate, the way performCalculation does. */
const calc = (expression: string, angleMode: 'DEG' | 'RAD' = 'DEG') =>
  evaluate(toMathJs(expression, angleMode));

const deg = (d: number) => (d * Math.PI) / 180;

describe('autoCloseParens', () => {
  it('leaves a balanced expression untouched', () => {
    expect(autoCloseParens('(5 + 3)', 0)).toBe('(5 + 3)');
  });

  it('appends one closer per unclosed group', () => {
    expect(autoCloseParens('((5 + 3', 2)).toBe('((5 + 3))');
  });
});

describe('toMathJs - function name mapping', () => {
  it('maps the log button to base-10 log', () => {
    expect(toMathJs('log(100)')).toBe('log10(100)');
    expect(calc('log(100)')).toBeCloseTo(2, 10);
  });

  it('maps the ln button to natural log', () => {
    expect(toMathJs('ln(e)')).toBe('log(e)');
    expect(calc('ln(e)')).toBeCloseTo(1, 10);
  });

  it('maps 10^ and e^ to pow and exp', () => {
    expect(calc('10^(3)')).toBeCloseTo(1000, 10);
    expect(calc('e^(1)')).toBeCloseTo(Math.E, 10);
  });

  it('converts π to the mathjs pi constant', () => {
    expect(calc('π')).toBeCloseTo(Math.PI, 10);
    expect(calc('2 * π')).toBeCloseTo(2 * Math.PI, 10);
  });
});

describe('toMathJs - factorial', () => {
  it('converts single and multi digit factorials', () => {
    expect(calc('5!')).toBe(120);
    expect(calc('10!')).toBe(3628800);
  });

  // Regression: /(\d+)!/ produced "3.factorial(5)" for "3.5!".
  it('treats a decimal factorial as one operand', () => {
    expect(toMathJs('3.5!')).toBe('factorial(3.5)');
    expect(calc('3.5!')).toBeCloseTo(11.6317283966, 8);
  });
});

describe('M2 tangent at degree poles', () => {
  // For a signed offset d in degrees, tan(90 + d) = -cot(d).
  // Compute from the offset alone so adding it to 90 cannot erase it.
  it.each([
    ['90 + 0.000000000000001', 1e-15],
    ['90 - 0.000000000000001', -1e-15],
    ['-90.000000000000001', -1e-15],
    ['-89.999999999999999', 1e-15],
    ['270 + 1E-20', 1e-20],
    ['-270 - 1E-20', -1e-20],
    ['450.000000000000001', 1e-15],
  ] as const)('preserves the signed distance for %s', (angle, offset) => {
    const radians = offset * Math.PI / 180;
    const expected = -Math.cos(radians) / Math.sin(radians);
    const expression = toMathJs(`tan(${angle})`);
    for (const evaluator of [evaluate, externalEvaluate]) {
      const actual = evaluator(expression);
      expect(Number.isFinite(actual)).toBe(true);
      expect(Math.abs((actual - expected) / expected)).toBeLessThan(1e-14);
    }
  });

  it('keeps a small negative distance from a periodic zero', () => {
    const expected = Math.tan(-1e-15 * Math.PI / 180);
    expect(calc('tan(180 - 1e-15)') / expected).toBeCloseTo(1, 13);
  });

  it.each(['90', '-90', '270', '-270', '450', '90 + 1E-15 - 1E-15'])(
    'rejects exactly %s degrees', angle => {
      expect(externalEvaluate(toMathJs(`tan(${angle})`))).toBeNaN();
    },
  );
});

describe('toMathJs - DEG mode forward trig', () => {
  it.each(['90', '-90', '270', '450', '45 + 45', 'sin⁻¹(1)'])(
    'BUG-15 rejects tangent at the exact degree pole %s',
    angle => {
      expect(calc(`tan(${angle})`)).toBeNaN();
    },
  );

  it.each(['89.99999999999999', '90.00000000000001'])(
    'R1 preserves nonzero cosine adjacent to 90 degrees at %s',
    angle => {
      expect(Math.sign(calc(`cos(${angle})`))).toBe(Number(angle) < 90 ? 1 : -1);
    },
  );

  it('converts degree arguments to radians', () => {
    expect(calc('sin(30)')).toBeCloseTo(0.5, 10);
    expect(calc('cos(60)')).toBeCloseTo(0.5, 10);
    expect(calc('tan(45)')).toBeCloseTo(1, 10);
  });

  it('handles several trig calls in one expression', () => {
    expect(calc('sin(30) + cos(60)')).toBeCloseTo(1, 10);
    expect(calc('sin(30) * cos(60) + tan(45)')).toBeCloseTo(1.25, 10);
  });

  it('converts an arithmetic argument as a whole angle', () => {
    expect(calc('sin(30 + 60)')).toBeCloseTo(1, 10);
    expect(calc('cos(2 * 30)')).toBeCloseTo(0.5, 10);
  });

  // Regression: the old regex stopped at the first ')', so the outer call
  // was left unconverted and evaluated as radians.
  it('converts arguments that contain their own parentheses', () => {
    expect(calc('sin((5 + 3) * 2)')).toBeCloseTo(Math.sin(deg(16)), 10);
  });

  // Regression: nested calls were wrapped once, not innermost-out.
  it('converts nested trig calls at every level', () => {
    expect(calc('sin(sin(30))')).toBeCloseTo(Math.sin(deg(Math.sin(deg(30)))), 12);
    expect(calc('sin(cos(60))')).toBeCloseTo(Math.sin(deg(Math.cos(deg(60)))), 12);
  });
});

describe('toMathJs - DEG mode inverse trig', () => {
  it('returns degrees from inverse trig', () => {
    expect(calc('sin⁻¹(0.5)')).toBeCloseTo(30, 10);
    expect(calc('cos⁻¹(0.5)')).toBeCloseTo(60, 10);
    expect(calc('tan⁻¹(1)')).toBeCloseTo(45, 10);
  });

  it('is consistent across combined inverse calls', () => {
    expect(calc('sin⁻¹(0.5) + cos⁻¹(0.5)')).toBeCloseTo(90, 10);
  });

  it('round-trips a forward then inverse conversion', () => {
    expect(calc('sin⁻¹(sin(30))')).toBeCloseTo(30, 8);
  });

  // Regression: `\bsin\(` also matches the "sin(" inside "asin(", so the
  // forward pass would degree-convert an inverse function's ratio argument.
  it('does not treat the sin inside asin as a forward call', () => {
    expect(toMathJs('sin⁻¹(0.5)')).toBe('(asin(0.5) * 180 / pi)');
    expect(toMathJs('cos⁻¹(0.5)')).toBe('(acos(0.5) * 180 / pi)');
    expect(toMathJs('tan⁻¹(1)')).toBe('(atan(1) * 180 / pi)');
  });
});

describe('toMathJs - RAD mode', () => {
  it.each(['π / 2', '-π / 2', '3 * π / 2'])('BUG-15 rejects the exact radian pole %s', angle => {
    expect(calc(`tan(${angle})`, 'RAD')).toBeNaN();
  });

  it.each([Math.PI / 2 - Number.EPSILON, Math.PI / 2 + Number.EPSILON])(
    'BUG-15 keeps the valid tangent adjacent to a radian pole at %s',
    angle => {
      expect(calc(`tan(${angle})`, 'RAD')).toBe(Math.tan(angle));
    },
  );

  it('BUG-15 preserves very small positive and negative angles', () => {
    expect(calc('tan(1e-20)', 'RAD')).toBe(Math.tan(1e-20));
    expect(calc('tan(-1e-20)')).toBe(Math.tan(deg(-1e-20)));
  });

  it('leaves trig arguments unconverted', () => {
    expect(calc('sin(30)', 'RAD')).toBeCloseTo(Math.sin(30), 10);
    expect(toMathJs('sin(30)', 'RAD')).toBe('sin(30)');
  });

  it('returns radians from inverse trig', () => {
    expect(calc('sin⁻¹(0.5)', 'RAD')).toBeCloseTo(Math.PI / 6, 10);
  });

  it('evaluates sin(π) as approximately zero', () => {
    expect(calc('sin(π)', 'RAD')).toBeCloseTo(0, 10);
  });
});

describe('toMathJs - scientific notation', () => {
  it.each(['2E', '2E-', '2E3.5', 'sin(2E)', '2E3E4'])(
    'BUG-17 rejects the entire malformed exponent in %s',
    expression => {
      expect(calc(expression)).toBeNaN();
    },
  );

  it('expands an uppercase E into an explicit power of ten', () => {
    // The later 10^( -> pow(10, rule (the INV+log button) also applies here;
    // the two compose, so the emitted form uses pow.
    expect(toMathJs('2E5')).toBe('(2 * pow(10, 5))');
    expect(calc('2E5')).toBe(200000);
  });

  it('coexists with the 10^ function from the INV+log button', () => {
    expect(calc('10^(2) + 2E3')).toBe(2100);
  });

  it('supports a decimal mantissa and a multi-digit exponent', () => {
    expect(calc('1.5E10')).toBe(15000000000);
    expect(calc('250E3')).toBe(250000);
  });

  it('supports negative exponents', () => {
    expect(calc('2E-3')).toBeCloseTo(0.002, 12);
  });

  it('composes with surrounding arithmetic', () => {
    expect(calc('2E5+1')).toBe(200001);
    expect(calc('2E5 * 2')).toBe(400000);
  });

  // The whole point of the uppercase/lowercase split: mathjs parses 2e5 and
  // 2E5 identically, so the constant must survive the expansion untouched.
  it('leaves the lowercase e constant alone', () => {
    expect(toMathJs('e')).toBe('e');
    expect(calc('e')).toBeCloseTo(Math.E, 12);
    expect(calc('e+1')).toBeCloseTo(Math.E + 1, 12);
  });

  it('treats a digit before the e constant as implicit multiplication', () => {
    expect(calc('2e')).toBeCloseTo(2 * Math.E, 12);
  });

  it('expands scientific notation inside a function argument', () => {
    expect(calc('sin(2E1)')).toBeCloseTo(Math.sin(deg(20)), 12);
  });
});

describe('domain handling', () => {
  // The shared instance runs with predictable: true so out-of-domain input
  // yields NaN rather than a complex number the display cannot render.
  it('returns NaN rather than a complex number for out-of-domain inverse trig', () => {
    expect(calc('sin⁻¹(2)')).toBeNaN();
    expect(calc('cos⁻¹(2)')).toBeNaN();
    expect(calc('sin⁻¹(-2)')).toBeNaN();
  });

  it('returns NaN for the square root of a negative number', () => {
    expect(evaluate('sqrt(-4)')).toBeNaN();
  });

  it('still accepts inverse trig at the edges of the domain', () => {
    expect(calc('sin⁻¹(1)')).toBeCloseTo(90, 10);
    expect(calc('sin⁻¹(-1)')).toBeCloseTo(-90, 10);
    expect(calc('cos⁻¹(1)')).toBeCloseTo(0, 10);
  });

  it('leaves arctangent unrestricted', () => {
    expect(calc('tan⁻¹(5)')).toBeCloseTo((Math.atan(5) * 180) / Math.PI, 10);
  });

  it('does not disturb ordinary calculations', () => {
    expect(evaluate('sqrt(16)')).toBe(4);
    expect(calc('5!')).toBe(120);
    expect(calc('2 ^ 3')).toBe(8);
  });

  // The bundle uses the number-only mathjs build for size. It has no Complex
  // type at all, so results must stay real numbers rather than objects the
  // display cannot format.
  it('always returns a plain number, never a complex object', () => {
    for (const expression of ['sin⁻¹(2)', 'sqrt(-4)', 'sin(30)', '5!']) {
      expect(typeof calc(expression)).toBe('number');
    }
  });
});

describe('toMathJs - non-trig expressions', () => {
  it('passes plain arithmetic through unchanged', () => {
    expect(toMathJs('(5 + 3) * 2')).toBe('(5 + 3) * 2');
    expect(calc('(5 + 3) * 2')).toBe(16);
  });

  it('supports power and mod operators', () => {
    expect(calc('2 ^ 3')).toBe(8);
    expect(calc('10 mod 3')).toBe(1);
  });
});
