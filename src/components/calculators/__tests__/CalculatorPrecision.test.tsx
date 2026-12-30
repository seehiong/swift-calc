import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../../../App';

// Exercise the real calculator wiring, including the handoff from a result
// to the next operand. Spaces separate keys, except for digit sequences.
function press(sequence: string) {
  for (const token of sequence.split(' ')) {
    const keys = /^[\d.]+$/.test(token) ? [...token] : [token];
    for (const key of keys) {
      fireEvent.click(screen.getByRole('button', { name: key }));
    }
  }
}

const display = () => screen.getByTestId('display-value').textContent;

describe('Calculator precision', () => {
  it.each([
    ['1 ÷ 3 = × 3 = − 1 =', '0'],
    ['1 ÷ 3 − 100 % =', '0'],
    ['Scientific 1 ÷ 3 − 100 % =', '0'],
    ['1 ÷ 3 × 3 = M+ C 1 ± M+ C MR', '0'],
    ['1 ÷ 3 = M+ C MR × 3 = − 1 =', '0'],
    ['1 ÷ 3 = M+ C MR', '0.33333333'],
    ['1 ÷ 3 = ±', '-0.33333333'],
    ['Scientific 1 ÷ 3 = sin', 'sin(0.33333333)'],
    ['Scientific 1 ÷ 3 = × 3 = INV sin⁻¹ =', '90'],
    ['Scientific ( 0.1 + 0.2 − 0.3 ) √x', '0'],
    ['Scientific 0.1 x² − 0.01 =', '0'],
    ['Scientific 1 EXP ± 1 + 0.2 − 0.3 =', '0'],
    ['0.1 × 3 − 0.3 = M+ C MR', '0'],
    ['0.3 ÷ 0.1 − 3 =', '0'],
    ['Scientific 0.1 + 0.2 − 0.3 =', '0'],
    ['Scientific 0.1 × 3 − 0.3 =', '0'],
    ['Scientific 0.1 + ( 0.2 ) − 0.3 = 1/x', 'Error'],
    ['Scientific 0.1 + 0.2 − 0.3 = 1/x', 'Error'],
    ['Scientific 90 cos =', '0'],
    ['Scientific 90 cos = 1/x', 'Error'],
    ['Scientific 180 sin =', '0'],
    ['Scientific 30 sin = − 0.5 =', '0'],
    ['Scientific 60 cos = × 2 = INV sin⁻¹ =', '90'],
    ['Scientific 30 sin = × 2 = INV sin⁻¹ =', '90'],
    ['Scientific DEG π sin =', '0'],
    ['Scientific DEG ( π ÷ 2 ) cos = 1/x', 'Error'],
    ['Scientific 1.0000000000000002 INV sin⁻¹ =', 'Error'],
    ['Scientific 1 EXP ± 20 = + 0 =', '1e-20'],
    ['Scientific 5 EXP ± 324 = × 1 =', '5e-324'],
  ])('R1 evaluates %s as %s', (sequence, expected) => {
    render(<App />);
    press(sequence);
    expect(display()).toBe(expected);
  });

  it('BUG-01 recalls the whole grouped result from memory', () => {
    render(<App />);
    press('999 + 1 = M+ C MR');
    expect(display()).toBe('1000');
  });

  it.each(['Standard', 'Scientific'])('BUG-02 uses the grouped base in %s', mode => {
    render(<App />);
    press(mode);
    press('999 + 1 = + 10 % =');
    expect(display()).toBe('1,100');
  });

  it.each(['Standard', 'Scientific'])('BUG-02 converts a standalone grouped decimal in %s', mode => {
    render(<App />);
    press(mode);
    press('1000 + 25.5 = %');
    expect(display()).toBe('10.255');
  });

  it('BUG-03 rejects an error without corrupting subsequent memory operations', () => {
    render(<App />);
    press('7 M+ C 1 ÷ 0 = M+ C 2 M+ C MR');
    expect(display()).toBe('9');
  });

  it.each([
    ['1 ÷ 3 × 3 =', '1'],
    ['1 ÷ 1000000000 × 1000000000 =', '1'],
    ['1 ÷ 3 = × 3 =', '1'],
    ['Scientific 1 ÷ 3 = × 3 =', '1'],
    ['Scientific 1 ÷ 3 = C Ans × 3 =', '1'],
    ['1 ÷ 3 = M+ C MR × 3 =', '1'],
    ['0.1 + 0.2 − 0.3 =', '0'],
    ['1 ÷ 3 × 3 − 1 =', '0'],
    ['1 ÷ 3 = ± × 3 =', '-1'],
    ['Scientific 1 ÷ 3 = ± × 3 =', '-1'],
    ['1 ÷ 3 = C 0.33333333 × 3 =', '0.99999999'],
    ['2 + 3 × 4 =', '20'],
  ])('BUG-04 keeps intermediate precision and entry semantics for %s', (sequence, expected) => {
    render(<App />);
    press(sequence);
    expect(display()).toBe(expected);
  });

  it('BUG-05 keeps a small EXP result usable for its reciprocal', () => {
    render(<App />);
    press('Scientific 1 EXP ± 9 =');
    expect(Number(display())).toBe(1e-9);
    press('1/x');
    expect(display()).toBe('1,000,000,000');
  });

  it('BUG-06 adds decimal memory values without exposing a binary tail', () => {
    render(<App />);
    press('0.1 M+ C 0.2 M+ C MR');
    expect(display()).toBe('0.3');
  });

  it('BUG-06 stores a calculated decimal sum without a binary tail', () => {
    render(<App />);
    press('0.1 + 0.2 = M+ C 0.3 ± M+ C MR');
    expect(display()).toBe('0');
  });

  it('BUG-06 cancels decimal memory exactly and removes the memory indicator', () => {
    render(<App />);
    press('0.1 M+ C 0.2 M+ C 0.3 ± M+ C MR');
    expect(display()).toBe('0');
    expect(screen.queryByText(/^M:/)).not.toBeInTheDocument();
  });
});
