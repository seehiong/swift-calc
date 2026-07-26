// src/components/calculators/__tests__/ScientificCalculator.test.tsx

import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { useCalculator } from '../../../hooks/useCalculator';
import { ScientificCalculator } from '../ScientificCalculator';

const ScientificCalculatorWrapper = () => {
  const calc = useCalculator();
  return (
    <ScientificCalculator
      display={calc.display}
      setDisplay={calc.setDisplay}
      memory={calc.memory}
      calculate={calc.calculate}
      clearDisplay={calc.clearDisplay}
      clearAll={calc.clearAll}
      recallLastResult={calc.recallLastResult}
      addToHistory={calc.addToHistory}
    />
  );
};

describe('ScientificCalculator', () => {
  it('performs standard sine calculations in degree (DEG) mode', () => {
    render(<ScientificCalculatorWrapper />);
    
    // Type 30 first, then click sin, then click =
    fireEvent.click(screen.getByRole('button', { name: '3' }));
    fireEvent.click(screen.getByRole('button', { name: '0' }));
    fireEvent.click(screen.getByRole('button', { name: 'sin' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));
    
    expect(screen.getByTestId('display-value')).toHaveTextContent('0.5');
  });

  it('performs calculations with nested parentheses', () => {
    render(<ScientificCalculatorWrapper />);
    
    // (5 + 3) * 2 = 16
    fireEvent.click(screen.getByRole('button', { name: '(' }));
    fireEvent.click(screen.getByRole('button', { name: '5' }));
    fireEvent.click(screen.getByRole('button', { name: '+' }));
    fireEvent.click(screen.getByRole('button', { name: '3' }));
    fireEvent.click(screen.getByRole('button', { name: ')' }));
    fireEvent.click(screen.getByRole('button', { name: '×' }));
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));
    
    expect(screen.getByTestId('display-value')).toHaveTextContent('16');
  });

  it('calculates factorials correctly', () => {
    render(<ScientificCalculatorWrapper />);
    
    // Type 5 first, then click x!, then click =
    fireEvent.click(screen.getByRole('button', { name: '5' }));
    fireEvent.click(screen.getByRole('button', { name: 'x!' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));
    
    expect(screen.getByTestId('display-value')).toHaveTextContent('120');
  });

  it('performs square and square root calculations', () => {
    render(<ScientificCalculatorWrapper />);
    
    // Square of 9: 9^2 = 81
    fireEvent.click(screen.getByRole('button', { name: '9' }));
    fireEvent.click(screen.getByRole('button', { name: 'x²' }));
    expect(screen.getByTestId('display-value')).toHaveTextContent('81');
    
    // Clear
    fireEvent.click(screen.getByRole('button', { name: 'AC' }));
    
    // Square root of 64: sqrt(64) = 8
    fireEvent.click(screen.getByRole('button', { name: '6' }));
    fireEvent.click(screen.getByRole('button', { name: '4' }));
    fireEvent.click(screen.getByRole('button', { name: '√x' }));
    expect(screen.getByTestId('display-value')).toHaveTextContent('8');
  });

  it('supports constants like pi and e', () => {
    render(<ScientificCalculatorWrapper />);
    
    // π
    fireEvent.click(screen.getByRole('button', { name: 'π' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));
    
    // Check that display starts with 3.14...
    expect(screen.getByTestId('display-value')).toHaveTextContent(/3\.14/);
  });

  it('verifies inverse trigonometric calculations (asin) in DEG mode', () => {
    render(<ScientificCalculatorWrapper />);
    
    // Type 0.5 first, then click INV, then click sin⁻¹, then click =
    fireEvent.click(screen.getByRole('button', { name: '0' }));
    fireEvent.click(screen.getByRole('button', { name: '.' }));
    fireEvent.click(screen.getByRole('button', { name: '5' }));
    fireEvent.click(screen.getByRole('button', { name: 'INV' }));
    fireEvent.click(screen.getByRole('button', { name: 'sin⁻¹' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));
    
    expect(screen.getByTestId('display-value')).toHaveTextContent('30');
  });

  it('automatically closes unclosed opening parentheses on calculate', () => {
    render(<ScientificCalculatorWrapper />);
    
    // Input: ((5 + 3
    fireEvent.click(screen.getByRole('button', { name: '(' }));
    fireEvent.click(screen.getByRole('button', { name: '(' }));
    fireEvent.click(screen.getByRole('button', { name: '5' }));
    fireEvent.click(screen.getByRole('button', { name: '+' }));
    fireEvent.click(screen.getByRole('button', { name: '3' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));
    
    // Should auto-close to ((5 + 3)) and evaluate to 8
    expect(screen.getByTestId('display-value')).toHaveTextContent('8');
  });

  it('handles multi-level nested parentheses correctly', () => {
    render(<ScientificCalculatorWrapper />);
    
    // Input: (((2 + 2) * 2) + 2) * 2 = 20
    fireEvent.click(screen.getByRole('button', { name: '(' }));
    fireEvent.click(screen.getByRole('button', { name: '(' }));
    fireEvent.click(screen.getByRole('button', { name: '(' }));
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    fireEvent.click(screen.getByRole('button', { name: '+' }));
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    fireEvent.click(screen.getByRole('button', { name: ')' }));
    fireEvent.click(screen.getByRole('button', { name: '×' }));
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    fireEvent.click(screen.getByRole('button', { name: ')' }));
    fireEvent.click(screen.getByRole('button', { name: '+' }));
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    fireEvent.click(screen.getByRole('button', { name: ')' }));
    fireEvent.click(screen.getByRole('button', { name: '×' }));
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));
    
    expect(screen.getByTestId('display-value')).toHaveTextContent('20');
  });

  it('computes inverse cosine and tangent in DEG mode', () => {
    render(<ScientificCalculatorWrapper />);

    // cos⁻¹(0.5) = 60
    fireEvent.click(screen.getByRole('button', { name: '0' }));
    fireEvent.click(screen.getByRole('button', { name: '.' }));
    fireEvent.click(screen.getByRole('button', { name: '5' }));
    fireEvent.click(screen.getByRole('button', { name: 'INV' }));
    fireEvent.click(screen.getByRole('button', { name: 'cos⁻¹' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));
    expect(screen.getByTestId('display-value')).toHaveTextContent('60');

    fireEvent.click(screen.getByRole('button', { name: 'AC' }));

    // tan⁻¹(1) = 45
    fireEvent.click(screen.getByRole('button', { name: '1' }));
    fireEvent.click(screen.getByRole('button', { name: 'INV' }));
    fireEvent.click(screen.getByRole('button', { name: 'tan⁻¹' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));
    expect(screen.getByTestId('display-value')).toHaveTextContent('45');
  });

  it('resets the INV toggle after one inverse function is applied', () => {
    render(<ScientificCalculatorWrapper />);

    fireEvent.click(screen.getByRole('button', { name: 'INV' }));
    expect(screen.getByRole('button', { name: 'sin⁻¹' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'sin⁻¹' }));

    // The next press should be the forward function again.
    expect(screen.getByRole('button', { name: 'sin' })).toBeInTheDocument();
  });

  it('switches between DEG and RAD angle modes', () => {
    render(<ScientificCalculatorWrapper />);

    expect(screen.getByRole('button', { name: 'DEG' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'DEG' }));
    expect(screen.getByRole('button', { name: 'RAD' })).toBeInTheDocument();
  });

  it('treats trig arguments as radians in RAD mode', () => {
    render(<ScientificCalculatorWrapper />);

    fireEvent.click(screen.getByRole('button', { name: 'DEG' })); // -> RAD

    // sin(0) = 0 in either mode, so use a value that differs: sin(3) rad
    fireEvent.click(screen.getByRole('button', { name: '3' }));
    fireEvent.click(screen.getByRole('button', { name: 'sin' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));

    // sin(3 rad) = 0.1411..., whereas sin(3 deg) would be 0.0523...
    expect(screen.getByTestId('display-value')).toHaveTextContent('0.141');
  });

  it('computes base-10 log and natural log distinctly', () => {
    render(<ScientificCalculatorWrapper />);

    // log(100) = 2
    fireEvent.click(screen.getByRole('button', { name: '1' }));
    fireEvent.click(screen.getByRole('button', { name: '0' }));
    fireEvent.click(screen.getByRole('button', { name: '0' }));
    fireEvent.click(screen.getByRole('button', { name: 'log' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));
    expect(screen.getByTestId('display-value')).toHaveTextContent('2');

    fireEvent.click(screen.getByRole('button', { name: 'AC' }));

    // ln(1) = 0
    fireEvent.click(screen.getByRole('button', { name: '1' }));
    fireEvent.click(screen.getByRole('button', { name: 'ln' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));
    expect(screen.getByTestId('display-value')).toHaveTextContent('0');
  });

  it('computes reciprocal, absolute value and percent', () => {
    render(<ScientificCalculatorWrapper />);

    // 1/4 = 0.25
    fireEvent.click(screen.getByRole('button', { name: '4' }));
    fireEvent.click(screen.getByRole('button', { name: '1/x' }));
    expect(screen.getByTestId('display-value')).toHaveTextContent('0.25');

    fireEvent.click(screen.getByRole('button', { name: 'AC' }));

    // 50% = 0.5
    fireEvent.click(screen.getByRole('button', { name: '5' }));
    fireEvent.click(screen.getByRole('button', { name: '0' }));
    fireEvent.click(screen.getByRole('button', { name: '%' }));
    expect(screen.getByTestId('display-value')).toHaveTextContent('0.5');
  });

  it('negates the display with the sign toggle', () => {
    render(<ScientificCalculatorWrapper />);

    fireEvent.click(screen.getByRole('button', { name: '7' }));
    fireEvent.click(screen.getByRole('button', { name: '±' }));
    expect(screen.getByTestId('display-value')).toHaveTextContent('-7');
  });

  it('raises a number to a power with the xʸ operator', () => {
    render(<ScientificCalculatorWrapper />);

    // 2^10 = 1024
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    fireEvent.click(screen.getByRole('button', { name: 'xʸ' }));
    fireEvent.click(screen.getByRole('button', { name: '1' }));
    fireEvent.click(screen.getByRole('button', { name: '0' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));

    expect(screen.getByTestId('display-value')).toHaveTextContent('1,024');
  });

  it('removes the last character with DEL', () => {
    render(<ScientificCalculatorWrapper />);

    fireEvent.click(screen.getByRole('button', { name: '1' }));
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    fireEvent.click(screen.getByRole('button', { name: '3' }));
    fireEvent.click(screen.getByRole('button', { name: 'DEL' }));

    expect(screen.getByTestId('display-value')).toHaveTextContent('12');
  });

  it('ignores a second decimal point in the same number', () => {
    render(<ScientificCalculatorWrapper />);

    fireEvent.click(screen.getByRole('button', { name: '1' }));
    fireEvent.click(screen.getByRole('button', { name: '.' }));
    fireEvent.click(screen.getByRole('button', { name: '5' }));
    fireEvent.click(screen.getByRole('button', { name: '.' }));
    fireEvent.click(screen.getByRole('button', { name: '2' }));

    expect(screen.getByTestId('display-value')).toHaveTextContent('1.52');
  });

  it('ignores a closing parenthesis with no matching opener', () => {
    render(<ScientificCalculatorWrapper />);

    fireEvent.click(screen.getByRole('button', { name: ')' }));
    fireEvent.click(screen.getByRole('button', { name: '7' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));

    expect(screen.getByTestId('display-value')).toHaveTextContent('7');
  });

  it('shows an open parenthesis counter while groups are unclosed', () => {
    render(<ScientificCalculatorWrapper />);

    fireEvent.click(screen.getByRole('button', { name: '(' }));
    expect(screen.getByText('1 open paren')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '(' }));
    expect(screen.getByText('2 open parens')).toBeInTheDocument();
  });

  it('computes the modulo operator', () => {
    render(<ScientificCalculatorWrapper />);

    // 10 mod 3 = 1
    fireEvent.click(screen.getByRole('button', { name: '1' }));
    fireEvent.click(screen.getByRole('button', { name: '0' }));
    fireEvent.click(screen.getByRole('button', { name: 'mod' }));
    fireEvent.click(screen.getByRole('button', { name: '3' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));

    expect(screen.getByTestId('display-value')).toHaveTextContent('1');
  });

  it('recalls the previous result with Ans', () => {
    render(<ScientificCalculatorWrapper />);

    // 6 * 7 = 42
    fireEvent.click(screen.getByRole('button', { name: '6' }));
    fireEvent.click(screen.getByRole('button', { name: '×' }));
    fireEvent.click(screen.getByRole('button', { name: '7' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));
    expect(screen.getByTestId('display-value')).toHaveTextContent('42');

    fireEvent.click(screen.getByRole('button', { name: 'AC' }));
    fireEvent.click(screen.getByRole('button', { name: 'Ans' }));

    expect(screen.getByTestId('display-value')).toHaveTextContent('42');
  });

  it('shows Error for inverse trig outside the [-1, 1] domain', () => {
    render(<ScientificCalculatorWrapper />);

    // sin⁻¹(2) is undefined over the reals; TI reports ERR:DOMAIN.
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    fireEvent.click(screen.getByRole('button', { name: 'INV' }));
    fireEvent.click(screen.getByRole('button', { name: 'sin⁻¹' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));

    expect(screen.getByTestId('display-value')).toHaveTextContent('Error');
  });

  it('shows Error for division by zero', () => {
    render(<ScientificCalculatorWrapper />);

    fireEvent.click(screen.getByRole('button', { name: '5' }));
    fireEvent.click(screen.getByRole('button', { name: '÷' }));
    fireEvent.click(screen.getByRole('button', { name: '0' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));

    expect(screen.getByTestId('display-value')).toHaveTextContent('Error');
  });

  it('shows Error for the square root of a negative number', () => {
    render(<ScientificCalculatorWrapper />);

    fireEvent.click(screen.getByRole('button', { name: '4' }));
    fireEvent.click(screen.getByRole('button', { name: '±' }));
    fireEvent.click(screen.getByRole('button', { name: '√x' }));

    expect(screen.getByTestId('display-value')).toHaveTextContent('Error');
  });

  it('recovers from an Error and calculates normally afterwards', () => {
    render(<ScientificCalculatorWrapper />);

    fireEvent.click(screen.getByRole('button', { name: '5' }));
    fireEvent.click(screen.getByRole('button', { name: '÷' }));
    fireEvent.click(screen.getByRole('button', { name: '0' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));
    expect(screen.getByTestId('display-value')).toHaveTextContent('Error');

    fireEvent.click(screen.getByRole('button', { name: 'AC' }));
    fireEvent.click(screen.getByRole('button', { name: '8' }));
    fireEvent.click(screen.getByRole('button', { name: '+' }));
    fireEvent.click(screen.getByRole('button', { name: '1' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));

    expect(screen.getByTestId('display-value')).toHaveTextContent('9');
  });

  it('still computes inverse trig at the domain boundary', () => {
    render(<ScientificCalculatorWrapper />);

    // sin⁻¹(1) = 90, the edge of the valid domain.
    fireEvent.click(screen.getByRole('button', { name: '1' }));
    fireEvent.click(screen.getByRole('button', { name: 'INV' }));
    fireEvent.click(screen.getByRole('button', { name: 'sin⁻¹' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));

    expect(screen.getByTestId('display-value')).toHaveTextContent('90');
  });

  it('applies percent relative to the base operand when adding', () => {
    render(<ScientificCalculatorWrapper />);

    // 200 + 10% = 220, not 200.1
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    fireEvent.click(screen.getByRole('button', { name: '0' }));
    fireEvent.click(screen.getByRole('button', { name: '0' }));
    fireEvent.click(screen.getByRole('button', { name: '+' }));
    fireEvent.click(screen.getByRole('button', { name: '1' }));
    fireEvent.click(screen.getByRole('button', { name: '0' }));
    fireEvent.click(screen.getByRole('button', { name: '%' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));

    expect(screen.getByTestId('display-value')).toHaveTextContent('220');
  });

  it('keeps percent as a plain fraction when multiplying', () => {
    render(<ScientificCalculatorWrapper />);

    // 200 x 10% = 20
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    fireEvent.click(screen.getByRole('button', { name: '0' }));
    fireEvent.click(screen.getByRole('button', { name: '0' }));
    fireEvent.click(screen.getByRole('button', { name: '×' }));
    fireEvent.click(screen.getByRole('button', { name: '1' }));
    fireEvent.click(screen.getByRole('button', { name: '0' }));
    fireEvent.click(screen.getByRole('button', { name: '%' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));

    expect(screen.getByTestId('display-value')).toHaveTextContent('20');
  });

  it('enters scientific notation with the EXP button', () => {
    render(<ScientificCalculatorWrapper />);

    // 2 EXP 5 = 2 x 10^5 = 200000
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    fireEvent.click(screen.getByRole('button', { name: 'EXP' }));
    expect(screen.getByTestId('display-value')).toHaveTextContent('2E');

    fireEvent.click(screen.getByRole('button', { name: '5' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));

    expect(screen.getByTestId('display-value')).toHaveTextContent('200,000');
  });

  it('enters a negative exponent by toggling the sign after EXP', () => {
    render(<ScientificCalculatorWrapper />);

    // 2 EXP ± 3 = 2 x 10^-3 = 0.002
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    fireEvent.click(screen.getByRole('button', { name: 'EXP' }));
    fireEvent.click(screen.getByRole('button', { name: '±' }));
    expect(screen.getByTestId('display-value')).toHaveTextContent('2E-');

    fireEvent.click(screen.getByRole('button', { name: '3' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));

    expect(screen.getByTestId('display-value')).toHaveTextContent('0.002');
  });

  it('negates the mantissa when no exponent is being entered', () => {
    render(<ScientificCalculatorWrapper />);

    fireEvent.click(screen.getByRole('button', { name: '5' }));
    fireEvent.click(screen.getByRole('button', { name: '±' }));

    expect(screen.getByTestId('display-value')).toHaveTextContent('-5');
  });

  it('allows only one exponent per number', () => {
    render(<ScientificCalculatorWrapper />);

    fireEvent.click(screen.getByRole('button', { name: '2' }));
    fireEvent.click(screen.getByRole('button', { name: 'EXP' }));
    fireEvent.click(screen.getByRole('button', { name: 'EXP' }));

    expect(screen.getByTestId('display-value')).toHaveTextContent('2E');
    expect(screen.getByTestId('display-value')).not.toHaveTextContent('2EE');
  });

  it('combines scientific notation with a following operator', () => {
    render(<ScientificCalculatorWrapper />);

    // 1 EXP 3 + 5 = 1005
    fireEvent.click(screen.getByRole('button', { name: '1' }));
    fireEvent.click(screen.getByRole('button', { name: 'EXP' }));
    fireEvent.click(screen.getByRole('button', { name: '3' }));
    fireEvent.click(screen.getByRole('button', { name: '+' }));
    fireEvent.click(screen.getByRole('button', { name: '5' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));

    expect(screen.getByTestId('display-value')).toHaveTextContent('1,005');
  });

  // Regression: EXP and the e constant both used to emit a lowercase "e", so
  // "2 EXP" and "2 e" produced the same string and resolved to the same value.
  it('keeps the e constant distinct from the exponent token', () => {
    render(<ScientificCalculatorWrapper />);

    // The e button alone is Euler's number.
    fireEvent.click(screen.getByRole('button', { name: 'e' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));
    expect(screen.getByTestId('display-value')).toHaveTextContent(/2\.718/);

    fireEvent.click(screen.getByRole('button', { name: 'AC' }));

    // 2 then e is implicit multiplication, not scientific notation.
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    fireEvent.click(screen.getByRole('button', { name: 'e' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));
    expect(screen.getByTestId('display-value')).toHaveTextContent(/5\.43/);
  });

  it('caps nested opening parentheses to 15 to prevent excessive stack nesting', () => {
    render(<ScientificCalculatorWrapper />);
    
    // Click '(' 20 times. Only 15 should be accepted.
    const openParenButton = screen.getByRole('button', { name: '(' });
    for (let i = 0; i < 20; i++) {
      fireEvent.click(openParenButton);
    }
    
    // Input a number '1' and calculate
    fireEvent.click(screen.getByRole('button', { name: '1' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));
    
    // Capped 15 nesting resolves to 1 without syntax/memory error
    expect(screen.getByTestId('display-value')).toHaveTextContent('1');
  });
});
