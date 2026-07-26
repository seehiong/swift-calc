// src/components/calculators/StandardCalculator.tsx

import React, { useState } from 'react';
import { CalculatorButton } from '../CalculatorButton';
import { Display } from '../Display';

interface StandardCalculatorProps {
  display: string;
  setDisplay: (value: string) => void;
  memory: number;
  calculate: (expression: string) => string;
  clearDisplay: () => void;
  clearAll: () => void;
  memoryAdd: () => void;
  memorySubtract: () => void;
  memoryRecall: () => void;
  memoryClear: () => void;
}

export const StandardCalculator: React.FC<StandardCalculatorProps> = ({
  display,
  setDisplay,
  memory,
  calculate,
  clearDisplay,
  clearAll,
  memoryAdd,
  memoryRecall,
  memoryClear,
}) => {
  const [expression, setExpression] = useState('');
  const [waitingForOperand, setWaitingForOperand] = useState(false);

  const inputNumber = (num: string) => {
    if (waitingForOperand) {
      setDisplay(num);
      setWaitingForOperand(false);
    } else {
      setDisplay(display === '0' ? num : display + num);
    }
  };

  const inputOperator = (nextOperator: string) => {
    if (expression === '') {
      setExpression(display + ' ' + nextOperator + ' ');
    } else {
      const result = calculate(expression + display);
      setExpression(result + ' ' + nextOperator + ' ');
    }

    setWaitingForOperand(true);
  };

  const performCalculation = () => {
    if (expression !== '') {
      const result = calculate(expression + display);
      setDisplay(result);
      setExpression('');
      setWaitingForOperand(true);
    }
  };

  const inputDecimal = () => {
    if (waitingForOperand) {
      setDisplay('0.');
      setWaitingForOperand(false);
    } else if (display.indexOf('.') === -1) {
      setDisplay(display + '.');
    }
  };

  const toggleSign = () => {
    if (display !== '0') {
      setDisplay(display.startsWith('-') ? display.slice(1) : '-' + display);
    }
  };

  /**
   * Apply the percent key the way a physical calculator does.
   *
   * With a pending + or -, the percentage is taken *of the base operand*, so
   * 200 + 10 % is 200 + 20 = 220 rather than 200 + 0.1. With * or / (and with
   * no pending operation at all) the percent is just a plain fraction, so
   * 200 * 10 % is 20 and a bare 50 % is 0.5.
   */
  const percentage = () => {
    const value = parseFloat(display);
    if (Number.isNaN(value)) return;

    const pending = expression.trim().split(' ');
    const operator = pending[pending.length - 1];
    const base = parseFloat(pending[0]);

    if ((operator === '+' || operator === '-') && Number.isFinite(base)) {
      setDisplay(((base * value) / 100).toString());
      return;
    }

    setDisplay((value / 100).toString());
  };

  const handleClear = () => {
    clearDisplay();
    setExpression('');
    setWaitingForOperand(false);
  };

  const handleAllClear = () => {
    clearAll();
    setExpression('');
    setWaitingForOperand(false);
  };

  return (
    <div className="max-w-md mx-auto">
      <Display value={display} memory={memory} expression={expression} />
      
      <div className="grid grid-cols-4 gap-3">
        {/* Row 1 */}
        <CalculatorButton value="AC" onClick={handleAllClear} variant="clear">AC</CalculatorButton>
        <CalculatorButton value="C" onClick={handleClear} variant="clear">C</CalculatorButton>
        <CalculatorButton value="±" onClick={toggleSign} variant="operator">±</CalculatorButton>
        <CalculatorButton value="÷" onClick={() => inputOperator('/')} variant="operator">÷</CalculatorButton>

        {/* Row 2 */}
        <CalculatorButton value="MC" onClick={memoryClear} variant="memory">MC</CalculatorButton>
        <CalculatorButton value="MR" onClick={memoryRecall} variant="memory">MR</CalculatorButton>
        <CalculatorButton value="M+" onClick={memoryAdd} variant="memory">M+</CalculatorButton>
        <CalculatorButton value="×" onClick={() => inputOperator('*')} variant="operator">×</CalculatorButton>

        {/* Row 3 */}
        <CalculatorButton value="7" onClick={() => inputNumber('7')}>7</CalculatorButton>
        <CalculatorButton value="8" onClick={() => inputNumber('8')}>8</CalculatorButton>
        <CalculatorButton value="9" onClick={() => inputNumber('9')}>9</CalculatorButton>
        <CalculatorButton value="-" onClick={() => inputOperator('-')} variant="operator">−</CalculatorButton>

        {/* Row 4 */}
        <CalculatorButton value="4" onClick={() => inputNumber('4')}>4</CalculatorButton>
        <CalculatorButton value="5" onClick={() => inputNumber('5')}>5</CalculatorButton>
        <CalculatorButton value="6" onClick={() => inputNumber('6')}>6</CalculatorButton>
        <CalculatorButton value="+" onClick={() => inputOperator('+')} variant="operator">+</CalculatorButton>

        {/* Row 5 */}
        <CalculatorButton value="1" onClick={() => inputNumber('1')}>1</CalculatorButton>
        <CalculatorButton value="2" onClick={() => inputNumber('2')}>2</CalculatorButton>
        <CalculatorButton value="3" onClick={() => inputNumber('3')}>3</CalculatorButton>
        <CalculatorButton value="%" onClick={percentage} variant="operator" className="row-span-2">%</CalculatorButton>

        {/* Row 6 */}
        <CalculatorButton value="0" onClick={() => inputNumber('0')} className="col-span-2">0</CalculatorButton>
        <CalculatorButton value="." onClick={inputDecimal}>.</CalculatorButton>
        
        {/* Equals button */}
        <CalculatorButton value="=" onClick={performCalculation} variant="equals" className="col-start-4 row-start-6">=</CalculatorButton>
      </div>
    </div>
  );
};