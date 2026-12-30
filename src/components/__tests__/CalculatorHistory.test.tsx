import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../../App';

function press(sequence: string) {
  for (const token of sequence.split(' ')) {
    if (['Standard', 'Scientific', 'Convert', 'Financial'].includes(token)) {
      fireEvent.click(screen.getByText(token));
      continue;
    }
    for (const key of /^[\d.]+$/.test(token) ? [...token] : [token]) {
      fireEvent.click(screen.getByText(key, { selector: 'button' }));
    }
  }
}

const display = () => screen.getByTestId('display-value').textContent;
const rows = () => screen.queryAllByTitle('Click to load result to display');
const expressions = () => rows().map(row => row.firstElementChild?.textContent);
const recall = (index = 0) => fireEvent.click(rows()[index]);

describe('M1 exact decimal transfers', () => {
  it.each([
    ['Scientific 0.1 + 0 =', '0.1'],
    ['Scientific Standard 0.1 + 0 =', '0.1'],
    ['Scientific 9007199254740993 Standard − 9007199254740992 =', '1'],
    ['9007199254740993 Scientific − 9007199254740992 =', '1'],
    ['1.00000000000000001 Scientific Standard − 1 =', '1e-17'],
    ['Scientific 5 EXP ± 324 Standard × 1 =', '5e-324'],
    ['9007199254740993 M+ C MR − 9007199254740992 =', '1'],
    ['9007199254740993 M+ C 9007199254740992 ± M+ C MR', '1'],
    ['9007199254740993 M+ C MR Scientific − 9007199254740992 =', '1'],
  ])('keeps entered digits for %s', (keys, expected) => {
    render(<App />);
    press(keys);
    expect(display()).toBe(expected);
  });

  it('shows the same large integer on transfer, storage and history recall', () => {
    render(<App />);
    press('Scientific 9007199254740993 Standard');
    expect(display()).toBe('9,007,199,254,740,993');
    press('M+');
    expect(screen.getByText(/^M:/).textContent?.replace(/,/g, '')).toContain('9007199254740993');
    press('C MR + 0 =');
    expect(rows()[0]).toHaveTextContent('= 9,007,199,254,740,993');
    press('C');
    recall();
    press('− 9007199254740992 =');
    expect(display()).toBe('1');
  });
});

describe('M3 exponentiation', () => {
  it.each([
    ['2 π x²', '39.4784176', '(2π)²'],
    ['2 π xʸ 2 =', '39.4784176', '(2π) ^ 2'],
    ['2 e xʸ 2 =', '29.5562244', '(2e) ^ 2'],
    ['3 ± xʸ 2 =', '9', '(-3) ^ 2'],
    ['3 ± xʸ 3 =', '-27', '(-3) ^ 3'],
    ['10 − 3 xʸ 2 =', '1', '10 - 3 ^ 2'],
    ['2 + 3 × 2 ± xʸ 2 =', '14', '2 + 3 * (-2) ^ 2'],
    ['( 2 − 5 ) xʸ 2 =', '9', '(2 - 5) ^ 2'],
    ['2 xʸ 3 xʸ 2 =', '512', '2 ^ 3 ^ 2'],
    ['2 xʸ 3 ± =', '0.125', '2 ^ -3'],
  ])('evaluates and records %s', (keys, expected, expression) => {
    render(<App />);
    press('Scientific ' + keys);
    expect(display()).toBe(expected);
    expect(expressions()).toEqual([expression]);
  });
});

describe('BUG-19 Standard history', () => {
  it('records a successful calculation once and keeps the mode and result', () => {
    render(<App />);
    press('2 + 3 = =');
    expect(expressions()).toEqual(['2 + 3']);
    expect(within(rows()[0]).getByText('= 5')).toBeInTheDocument();
    expect(screen.getByText('standard')).toBeInTheDocument();
  });

  it('records the complete left-to-right calculation only when finished', () => {
    render(<App />);
    press('2 + 3 ×');
    expect(rows()).toHaveLength(0);
    press('4 =');
    expect(expressions()).toEqual(['(2 + 3) * 4']);
    expect(display()).toBe('20');
  });

  it('keeps entered percentages instead of substituted operands', () => {
    render(<App />);
    press('200 + 10 % =');
    expect(expressions()).toEqual(['200 + 10%']);
    expect(display()).toBe('220');
  });

  it('records a standalone percent once', () => {
    render(<App />);
    press('50 % =');
    expect(expressions()).toEqual(['50%']);
  });

  it('excludes failures, memory operations, abandoned calculations and bare equals', () => {
    render(<App />);
    press('= 5 M+ C MR + 3 AC 1 ÷ 0 =');
    expect(rows()).toHaveLength(0);
  });

  it('orders both modes newest first and clears only the history', () => {
    render(<App />);
    press('2 + 3 = Scientific 8 ÷ 2 =');
    expect(expressions()).toEqual(['8 / 2', '2 + 3']);
    press('Clear');
    expect(rows()).toHaveLength(0);
    expect(display()).toBe('4');
  });
});

describe('BUG-20 switching modes', () => {
  it.each([
    ['2 + 3 = Scientific 4 + 1 =', '5'],
    ['Scientific 2 + 3 = Standard 4 + 1 =', '5'],
    ['999 + 1 = Scientific 4', '4'],
    ['Scientific 999 + 1 = Standard . 5', '0.5'],
    ['2 + 3 = Convert Standard 4', '4'],
    ['Scientific 2 + 3 = Financial Scientific . 5', '0.5'],
    ['1 ÷ 0 = Scientific 4', '4'],
    ['Scientific 1 ÷ 0 = Standard 4', '4'],
    ['1 ÷ 3 = Scientific × 3 =', '1'],
    ['Scientific 1 ÷ 3 = Standard × 3 =', '1'],
    ['2 + Standard 3 =', '5'],
    ['9 M+ C Scientific 2 + 3 = Standard MR', '9'],
  ])('handles %s', (sequence, expected) => {
    render(<App />);
    press(sequence);
    expect(display()).toBe(expected);
  });
});

describe('BUG-21 unfinished scientific expressions', () => {
  it.each(['30 sin', '100 log', '5 x!', 'π', '2 EXP', '( 2 + 3 )', '1 ÷ 0 ='])(
    'does not transfer %s to Standard',
    sequence => {
      render(<App />);
      press('Scientific ' + sequence + ' Standard');
      expect(display()).toBe('0');
      expect(rows()).toHaveLength(0);
      press('+ 1 =');
      expect(display()).toBe('1');
    },
  );

  it('carries completed DEG results without re-evaluation', () => {
    render(<App />);
    press('Scientific 30 sin = Standard + 1 =');
    expect(display()).toBe('1.5');
  });

  it('keeps Ans when an unfinished expression is discarded', () => {
    render(<App />);
    press('Scientific 6 × 7 = 30 sin Convert Standard Scientific Ans');
    expect(display()).toBe('42');
  });
});

describe('BUG-22 history recall', () => {
  it.each([
    ['C', '4 + 1 =', '5'],
    ['AC', '. 5', '0.5'],
    ['9', '4', '4'],
    ['3 +', '× 2 =', '10'],
    ['( 2 + 3', '+ 1 =', '6'],
    ['Standard C', '4 + 1 =', '5'],
    ['Standard 9 +', '× 2 =', '10'],
    ['Standard 8 + 1 =', '4', '4'],
  ])('loads a completed result after %s, then handles %s', (before, after, expected) => {
    render(<App />);
    press('Scientific 2 + 3 = ' + before);
    const count = rows().length;
    recall(count - 1);
    expect(display()).toBe('5');
    expect(rows()).toHaveLength(count);
    press(after);
    expect(display()).toBe(expected);
  });

  it('can recall the same value again even if the display already matches it', () => {
    render(<App />);
    press('Scientific 2 + 3 =');
    recall();
    press('C 5');
    recall();
    press('2');
    expect(display()).toBe('2');
  });

  it('preserves the current angle setting but clears unfinished groups and INV', () => {
    render(<App />);
    press('Scientific 2 + 3 = DEG ( 4 + INV');
    recall();
    expect(screen.getByText('RAD')).toBeInTheDocument();
    expect(screen.queryByText(/open paren/)).not.toBeInTheDocument();
    expect(screen.getByText('sin', { selector: 'button' })).toBeInTheDocument();
  });

  it.each(['Standard', 'Scientific'])('recalls a precise operand into %s', mode => {
    render(<App />);
    press('Scientific 1 ÷ 3 = 7 + 1 = ' + mode);
    recall(1);
    expect(display()).toBe('0.33333333');
    press('× 3 =');
    expect(display()).toBe('1');
  });

  it('R1 keeps a repeating quotient precise after recall and cancellation', () => {
    render(<App />);
    press('1 ÷ 3 = C');
    recall();
    press('× 3 = − 1 =');
    expect(display()).toBe('0');
  });

  it('preserves Standard precision across a history recall into Scientific', () => {
    render(<App />);
    press('1 ÷ 3 = Scientific');
    expect(rows()).toHaveLength(1);
    recall();
    press('× 3 =');
    expect(display()).toBe('1');
  });

  it('does not replace Ans or add a new record when recalling an older result', () => {
    render(<App />);
    press('Scientific 1 + 1 = 2 + 3 =');
    recall(1);
    press('Ans');
    expect(display()).toBe('5');
    expect(rows()).toHaveLength(2);
  });

  it('reuses a small scientific result without rounding to zero', () => {
    render(<App />);
    press('Scientific 1 EXP ± 9 = C');
    recall();
    press('1/x');
    expect(display()).toBe('1,000,000,000');
  });
});

describe('BUG-23 scientific history', () => {
  it.each([
    ['30 sin + 60 cos + 10 % DEG =', '1.1', '(sin(30) + cos(60)) [DEG] + 10%', 'RAD'],
    ['30 sin + 10 % DEG =', '0.55', 'sin(30) [DEG] + 10%', 'RAD'],
    ['DEG ( π ÷ 2 ) sin − 10 % RAD =', '0.9', 'sin((π / 2)) [RAD] - 10%', 'DEG'],
    ['30 sin + 10 % DEG + 30 sin =', '-0.43803162', 'sin(30) [DEG] + 10% + sin(30)', 'RAD'],
  ])('R3 preserves the percentage base and its angle in %s', (keys, result, expression, mode) => {
    render(<App />);
    press('Scientific ' + keys);
    expect(display()).toBe(result);
    expect(expressions()).toEqual([expression]);
    expect(rows()[0]).toHaveTextContent('= ' + result);
    expect(screen.getByText('scientific · ' + mode)).toBeInTheDocument();
  });

  it.each([
    ['9 √x', '√(9)'],
    ['5 x²', '(5)²'],
    ['4 1/x', '1/(4)'],
    ['3 ± |x|', '|-3|'],
    ['50 %', '50%'],
    ['30 sin x²', '(sin(30))²'],
    ['( 2 + 3 ) x²', '(2 + 3)²'],
    ['5 x! %', '5!%'],
  ])('records immediate %s once even after repeated equals', (sequence, expression) => {
    render(<App />);
    press('Scientific ' + sequence);
    expect(expressions()).toEqual([expression]);
    press('= =');
    expect(expressions()).toEqual([expression]);
  });

  it.each([
    ['2 + 9 √x =', '2 + √(9)'],
    ['2 + ( 3 × 4 x² ) =', '2 + (3 * (4)²)'],
    ['( 2 + ( 3 × 4 =', '(2 + (3 * 4))'],
    ['200 + 10 % =', '200 + 10%'],
    ['2 + 9 √x sin =', '2 + sin(√(9))'],
    ['2 + 9 √x x! =', '2 + (√(9))!'],
  ])('keeps the original operands in %s without intermediate entries', (sequence, expression) => {
    render(<App />);
    press('Scientific ' + sequence);
    expect(expressions()).toEqual([expression]);
  });

  it('distinguishes DEG and RAD results for the same expression', () => {
    render(<App />);
    press('Scientific 30 sin = DEG 30 sin =');
    expect(expressions()).toEqual(['sin(30)', 'sin(30)']);
    expect(screen.getByText(/scientific.*DEG/)).toBeInTheDocument();
    expect(screen.getByText(/scientific.*RAD/)).toBeInTheDocument();
    expect(rows()[0]).toHaveTextContent('-0.98803162');
    expect(rows()[1]).toHaveTextContent('0.5');
  });

  it('identifies an already evaluated DEG operand in a calculation finished in RAD', () => {
    render(<App />);
    press('Scientific 2 + 30 sin x² DEG + 30 sin =');
    expect(display()).toBe('1.26196838');
    expect(expressions()).toEqual(['2 + (sin(30))² [DEG] + sin(30)']);
    expect(screen.getByText(/scientific.*RAD/)).toBeInTheDocument();
  });

  it('allows deliberately re-entering the same calculation', () => {
    render(<App />);
    press('Scientific 2 + 3 = = 2 + 3 =');
    expect(expressions()).toEqual(['2 + 3', '2 + 3']);
  });

  it('keeps separate calculations without adding a numeric identity', () => {
    render(<App />);
    press('Scientific 2 + 3 = x² = =');
    expect(expressions()).toEqual(['(5)²', '2 + 3']);
  });

  it('skips errors and bare numbers while preserving Ans', () => {
    render(<App />);
    press('Scientific 7 = 4 ± √x = C 90 tan = Ans');
    expect(display()).toBe('7');
    expect(rows()).toHaveLength(0);
  });

  it('discards abandoned operand labels and avoids duplicate recall entries', () => {
    render(<App />);
    press('Scientific 2 + 9 √x C 3 + 4 =');
    recall();
    press('= =');
    expect(expressions()).toEqual(['3 + 4']);
  });
});
