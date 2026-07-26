// src/components/calculators/__tests__/StandardCalculator.test.tsx

import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { useCalculator } from '../../../hooks/useCalculator';
import { StandardCalculator } from '../StandardCalculator';

const StandardCalculatorWrapper = () => {
  const calc = useCalculator();
  return (
    <StandardCalculator
      display={calc.display}
      setDisplay={calc.setDisplay}
      memory={calc.memory}
      calculate={calc.calculate}
      clearDisplay={calc.clearDisplay}
      clearAll={calc.clearAll}
      memoryAdd={calc.memoryAdd}
      memorySubtract={calc.memorySubtract}
      memoryRecall={calc.memoryRecall}
      memoryClear={calc.memoryClear}
    />
  );
};

describe('StandardCalculator', () => {
  // Regression: the running total is re-fed into the next expression, and a
  // comma-grouped result such as "1,000,000" failed to parse.
  it('continues calculating from a comma-grouped running total', () => {
    render(<StandardCalculatorWrapper />);

    // 1000 x 1000 = 1,000,000, then + 1
    fireEvent.click(screen.getByRole('button', { name: '1' }));
    fireEvent.click(screen.getByRole('button', { name: '0' }));
    fireEvent.click(screen.getByRole('button', { name: '0' }));
    fireEvent.click(screen.getByRole('button', { name: '0' }));
    fireEvent.click(screen.getByRole('button', { name: '×' }));
    fireEvent.click(screen.getByRole('button', { name: '1' }));
    fireEvent.click(screen.getByRole('button', { name: '0' }));
    fireEvent.click(screen.getByRole('button', { name: '0' }));
    fireEvent.click(screen.getByRole('button', { name: '0' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));
    expect(screen.getByTestId('display-value')).toHaveTextContent('1,000,000');

    fireEvent.click(screen.getByRole('button', { name: '+' }));
    fireEvent.click(screen.getByRole('button', { name: '1' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));

    expect(screen.getByTestId('display-value')).toHaveTextContent('1,000,001');
  });

  describe('percent key', () => {
    // Convention: with a pending + or -, % is taken of the base operand.
    it('adds a percentage of the base operand', () => {
      render(<StandardCalculatorWrapper />);
      fireEvent.click(screen.getByRole('button', { name: '2' }));
      fireEvent.click(screen.getByRole('button', { name: '0' }));
      fireEvent.click(screen.getByRole('button', { name: '0' }));
      fireEvent.click(screen.getByRole('button', { name: '+' }));
      fireEvent.click(screen.getByRole('button', { name: '1' }));
      fireEvent.click(screen.getByRole('button', { name: '0' }));
      fireEvent.click(screen.getByRole('button', { name: '%' }));

      // 10% of 200 = 20, shown before completing the addition.
      expect(screen.getByTestId('display-value')).toHaveTextContent('20');

      fireEvent.click(screen.getByRole('button', { name: '=' }));
      expect(screen.getByTestId('display-value')).toHaveTextContent('220');
    });

    it('subtracts a percentage of the base operand', () => {
      render(<StandardCalculatorWrapper />);
      fireEvent.click(screen.getByRole('button', { name: '2' }));
      fireEvent.click(screen.getByRole('button', { name: '0' }));
      fireEvent.click(screen.getByRole('button', { name: '0' }));
      fireEvent.click(screen.getByRole('button', { name: '−' }));
      fireEvent.click(screen.getByRole('button', { name: '1' }));
      fireEvent.click(screen.getByRole('button', { name: '0' }));
      fireEvent.click(screen.getByRole('button', { name: '%' }));
      fireEvent.click(screen.getByRole('button', { name: '=' }));

      expect(screen.getByTestId('display-value')).toHaveTextContent('180');
    });

    // With * or / the percent stays a plain fraction, so 200 x 10% = 20.
    it('treats percent as a plain fraction when multiplying', () => {
      render(<StandardCalculatorWrapper />);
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

    it('converts a standalone value to a fraction', () => {
      render(<StandardCalculatorWrapper />);
      fireEvent.click(screen.getByRole('button', { name: '5' }));
      fireEvent.click(screen.getByRole('button', { name: '0' }));
      fireEvent.click(screen.getByRole('button', { name: '%' }));

      expect(screen.getByTestId('display-value')).toHaveTextContent('0.5');
    });
  });

  it('renders initial display value of 0', () => {
    render(<StandardCalculatorWrapper />);
    expect(screen.getByTestId('display-value')).toHaveTextContent('0');
  });

  it('inputs numbers and decimal points correctly', () => {
    render(<StandardCalculatorWrapper />);
    
    fireEvent.click(screen.getByRole('button', { name: '5' }));
    fireEvent.click(screen.getByRole('button', { name: '.' }));
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    
    expect(screen.getByTestId('display-value')).toHaveTextContent('5.2');
  });

  it('performs basic addition correctly', () => {
    render(<StandardCalculatorWrapper />);
    
    fireEvent.click(screen.getByRole('button', { name: '5' }));
    fireEvent.click(screen.getByRole('button', { name: '+' }));
    fireEvent.click(screen.getByRole('button', { name: '7' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));
    
    expect(screen.getByTestId('display-value')).toHaveTextContent('12');
  });

  it('performs subtraction correctly', () => {
    render(<StandardCalculatorWrapper />);
    
    fireEvent.click(screen.getByRole('button', { name: '9' }));
    fireEvent.click(screen.getByRole('button', { name: '−' })); // Unicode minus
    fireEvent.click(screen.getByRole('button', { name: '4' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));
    
    expect(screen.getByTestId('display-value')).toHaveTextContent('5');
  });

  it('performs multiplication correctly', () => {
    render(<StandardCalculatorWrapper />);
    
    fireEvent.click(screen.getByRole('button', { name: '6' }));
    fireEvent.click(screen.getByRole('button', { name: '×' })); // Unicode multiply
    fireEvent.click(screen.getByRole('button', { name: '8' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));
    
    expect(screen.getByTestId('display-value')).toHaveTextContent('48');
  });

  it('performs division correctly', () => {
    render(<StandardCalculatorWrapper />);
    
    fireEvent.click(screen.getByRole('button', { name: '8' }));
    fireEvent.click(screen.getByRole('button', { name: '÷' })); // Unicode divide
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    fireEvent.click(screen.getByRole('button', { name: '=' }));
    
    expect(screen.getByTestId('display-value')).toHaveTextContent('4');
  });

  it('handles signs (positive/negative toggle) correctly', () => {
    render(<StandardCalculatorWrapper />);
    
    fireEvent.click(screen.getByRole('button', { name: '7' }));
    fireEvent.click(screen.getByRole('button', { name: '±' }));
    
    expect(screen.getByTestId('display-value')).toHaveTextContent('-7');
    
    fireEvent.click(screen.getByRole('button', { name: '±' }));
    expect(screen.getByTestId('display-value')).toHaveTextContent('7');
  });

  it('calculates percentages correctly', () => {
    render(<StandardCalculatorWrapper />);
    
    fireEvent.click(screen.getByRole('button', { name: '5' }));
    fireEvent.click(screen.getByRole('button', { name: '0' }));
    fireEvent.click(screen.getByRole('button', { name: '%' }));
    
    expect(screen.getByTestId('display-value')).toHaveTextContent('0.5');
  });

  it('supports clear (C) and all clear (AC) operations', () => {
    render(<StandardCalculatorWrapper />);
    
    fireEvent.click(screen.getByRole('button', { name: '8' }));
    fireEvent.click(screen.getByRole('button', { name: 'C' }));
    expect(screen.getByTestId('display-value')).toHaveTextContent('0');
    
    fireEvent.click(screen.getByRole('button', { name: '9' }));
    fireEvent.click(screen.getByRole('button', { name: '+' }));
    fireEvent.click(screen.getByRole('button', { name: '3' }));
    fireEvent.click(screen.getByRole('button', { name: 'AC' }));
    expect(screen.getByTestId('display-value')).toHaveTextContent('0');
  });

  it('verifies memory operations (M+, MR, MC)', () => {
    render(<StandardCalculatorWrapper />);
    
    // Input 9 and add to memory
    fireEvent.click(screen.getByRole('button', { name: '9' }));
    fireEvent.click(screen.getByRole('button', { name: 'M+' }));
    
    // Clear screen
    fireEvent.click(screen.getByRole('button', { name: 'C' }));
    expect(screen.getByTestId('display-value')).toHaveTextContent('0');
    
    // Recall memory
    fireEvent.click(screen.getByRole('button', { name: 'MR' }));
    expect(screen.getByTestId('display-value')).toHaveTextContent('9');
    
    // Clear memory
    fireEvent.click(screen.getByRole('button', { name: 'MC' }));
    fireEvent.click(screen.getByRole('button', { name: 'C' }));
    fireEvent.click(screen.getByRole('button', { name: 'MR' }));
    expect(screen.getByTestId('display-value')).toHaveTextContent('0');
  });
});
