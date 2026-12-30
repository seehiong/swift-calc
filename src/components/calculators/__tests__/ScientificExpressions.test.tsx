import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../../../App';
import { useState } from 'react';
import { evaluate } from 'mathjs/number';
import { ScientificCalculator } from '../ScientificCalculator';

function ConsumerCalculator() {
  const [display, setDisplay] = useState('0');
  const clear = () => setDisplay('0');
  return <ScientificCalculator
    display={display} setDisplay={setDisplay} memory={0}
    clearAll={clear} clearDisplay={clear} recallLastResult={clear} addToHistory={() => {}}
    calculate={expression => {
      const value = evaluate(expression);
      const result = Number.isFinite(value) ? String(value) : 'Error';
      setDisplay(result);
      return result;
    }}
  />;
}

it.each([
  ['4 5 tan =', 1],
  ['DEG 1 tan =', Math.tan(1)],
  ['9 0 tan =', 'Error'],
  ['DEG ( π ÷ 2 ) tan =', 'Error'],
])('R4 supports a plain Math.js callback for %s', (sequence, expected) => {
  render(<ConsumerCalculator />);
  for (const key of sequence.split(' ')) {
    fireEvent.click(screen.getByText(key, { selector: 'button' }));
  }
  const value = screen.getByTestId('display-value').textContent;
  if (typeof expected === 'number') expect(Number(value)).toBeCloseTo(expected, 12);
  else expect(value).toBe(expected);
});

// Use the app's real hook, including its unrounded operand and Ans state.
function run(sequence: string) {
  render(<App />);
  fireEvent.click(screen.getByText('Scientific'));
  for (const token of sequence.split(' ')) {
    for (const key of /^[\d.]+$/.test(token) ? [...token] : [token]) {
      fireEvent.click(screen.getByText(key, { selector: 'button' }));
    }
  }
  return screen.getByTestId('display-value').textContent;
}

describe('Scientific expression entry', () => {
  it('M2 evaluates the entered decimal sum just above 90 degrees', () => {
    const value = Number(run('( 90 + 0.000000000000001 ) tan =')?.replace(/,/g, ''));
    expect(Number.isFinite(value)).toBe(true);
    expect(value / (-180 / (Math.PI * 1e-15))).toBeCloseTo(1, 13);
  });

  it.each([
    ['1 ÷ 0 = DEL 2 + 2 =', '4'],
    ['90 tan = DEL . 5 =', '0.5'],
    ['7 = 4 ± √x DEL Ans', '7'],
    ['2 + 4 ± √x DEL 3 =', '5'],
  ])('R8 recovers after %s', (keys, expected) => {
    expect(run(keys)).toBe(expected);
  });

  it.each([
    ['07', '30 sin x²', '0.25'],
    ['07', 'DEG 30 sin x²', '0.97620649'],
    ['07', '0.5 INV sin⁻¹ x²', '900'],
    ['07', '2 + 30 sin x² =', '2.25'],
    ['08', '100 log x²', '4'],
    ['08', 'e ln x²', '1'],
    ['08', '2 INV 10ˣ √x', '10'],
    ['09', 'π x²', '9.8696044'],
    ['09', 'π 1/x', '0.31830989'],
    ['09', 'π √x', '1.77245385'],
    ['09', 'π |x|', '3.14159265'],
    ['09', 'π %', '0.03141593'],
    ['09', '2 π x²', '39.4784176'],
    ['09', '2 e x²', '29.5562244'],
    ['10', '( 30 sin ) =', '0.5'],
    ['10', '( 5 x! ) =', '120'],
    ['10', '( 4 x² ) =', '16'],
    ['10', '( 3 ± ) =', '-3'],
    ['10', '2 × ( 3 + ( 30 sin ) ) =', '7'],
    ['10', '( 30 sin =', '0.5'],
    ['11', '( 2 + 3 ) x²', '25'],
    ['11', '( 9 ) √x', '3'],
    ['11', '( 3 + 4 ) 1/x', '0.14285714'],
    ['11', '( 3 − 7 ) |x|', '4'],
    ['11', '( 15 + 15 ) sin =', '0.5'],
    ['11', '2 + 3 × ( 2 + 3 ) x² =', '77'],
    ['11', '( 2 + 3 ) ( 4 − 1 ) =', '15'],
    ['11', '( 2 + 3 ) x! =', '120'],
    ['11', '( 2 + 3 ) xʸ 2 =', '25'],
    ['11', '( 2 + 3 ) π =', '15.70796327'],
    ['11', 'DEG ( π ÷ 4 ) tan =', '1'],
    ['12', '2 + 0 ( 3 ) =', '2'],
    ['12', '2 + 0 π =', '2'],
    ['12', '2 + 0 e =', '2'],
    ['12', '0 ( 5 + 2 ) =', '0'],
    ['12', '0 π x²', '0'],
    ['12', '0 C π =', '3.14159265'],
    ['12', '5 ( 2 + 3 ) =', '25'],
    ['13', '( 200 ) + 10 % =', '220'],
    ['13', '100 × 2 + 10 % =', '220'],
    ['13', '100 + 50 × 2 − 10 % =', '180'],
    ['13', '2 × ( 200 + 10 % ) =', '440'],
    ['13', '100 + ( 30 + 20 ) × 10 % =', '105'],
    ['13', '100 + 10 % + 10 % =', '121'],
    ['13', '200 ÷ 10 % =', '2,000'],
    ['13', '5 x! + 10 % =', '132'],
    ['13', '100 + 50 × 2 + 10 % × 2 =', '240'],
    ['14', '5 x! |x|', '120'],
    ['14', '5 x! %', '1.2'],
    ['14', '200 + 3 x! % =', '212'],
    ['14', '999 + 1 = |x|', '1,000'],
    ['15', '90 tan =', 'Error'],
    ['15', '90 ± tan =', 'Error'],
    ['15', '270 tan x²', 'Error'],
    ['15', '( 45 + 45 ) tan =', 'Error'],
    ['15', 'DEG ( π ÷ 2 ) tan =', 'Error'],
    ['15', '7 = C 90 tan = Ans', '7'],
    ['16', '3 ± x! =', 'Error'],
    ['16', '0 ± x! =', '1'],
    ['16', '( 2 − 5 ) x! =', 'Error'],
    ['16', '0 − 3 x! =', '-6'],
    ['16', '3 x! ± =', '-6'],
    ['16', '3.5 x! =', '11.6317284'],
    ['17', '2 EXP =', 'Error'],
    ['17', '2 EXP ± =', 'Error'],
    ['17', '2 EXP 3 . 5 =', 'Error'],
    ['17', '1.5 EXP 3 . 5 =', 'Error'],
    ['17', '2 EXP 3 sin ± =', '0.34202014'],
    ['17', '2 EXP + 3 =', 'Error'],
    ['17', '2 EXP x²', 'Error'],
    ['17', '2 EXP 3 ÷ 4 =', '500'],
    ['17', '2 EXP 3 ± =', '0.002'],
    ['17', '5 EXP ± 324 =', '5e-324'],
    ['17', '2 EXP 3 DEL =', 'Error'],
    ['18', '2 ± EXP 3 =', '-2,000'],
    ['18', '1.5 ± EXP ± 2 =', '-0.015'],
    ['18', '2 ± EXP 3 × 2 =', '-4,000'],
    ['18', '2 ± EXP ± 3 × 1000 =', '-2'],
  ])('BUG-%s evaluates %s as %s', (_id, sequence, expected) => {
    expect(run(sequence)).toBe(expected);
  });

  it.each([
    ['89.99999999999999', 1],
    ['90.00000000000001', -1],
  ] as const)('BUG-15 accepts the adjacent representable angle %s°', (angle, sign) => {
    const value = Number(run(`${angle} tan =`)?.replace(/,/g, ''));
    expect(Number.isFinite(value)).toBe(true);
    expect(Math.sign(value)).toBe(sign);
  });

  it('BUG-18 preserves a small negative mantissa with a negative exponent', () => {
    expect(Number(run('2 ± EXP ± 12 ='))).toBe(-2e-12);
  });
});
