// src/components/calculators/StandardCalculator.tsx

import React, { useState } from 'react';
import { CalculatorButton } from '../CalculatorButton';
import { Display } from '../Display';
import { formatResult, parseOperand, percentageOf } from '../../utils/numbers';

interface StandardCalculatorProps {
  display: string;
  operand?: string;
  setDisplay: (value: string) => void;
  memory: number;
  calculate: (expression: string, output?: 'display' | 'operand') => string;
  clearDisplay: () => void;
  clearAll: () => void;
  memoryAdd: () => void;
  memorySubtract: () => void;
  memoryRecall: () => void;
  memoryClear: () => void;
}

export const StandardCalculator: React.FC<StandardCalculatorProps> = ({
  display,
  operand: rawOperand,
  setDisplay,
  memory,
  calculate,
  clearDisplay,
  clearAll,
  memoryAdd,
  memoryRecall,
  memoryClear,
}) => {
  const operand = rawOperand ?? display;
  const [pending, setPending] = useState<{ expression: string; label: string }>();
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
    const left = pending ? calculate(pending.expression + operand, 'operand') : operand;
    const value = parseOperand(left);
    const label = pending ? (value === undefined ? left : formatResult(value)) : display;
    const suffix = ' ' + nextOperator + ' ';
    setPending({ expression: left + suffix, label: label + suffix });
    setWaitingForOperand(true);
  };

  const performCalculation = () => {
    if (pending) {
      const result = calculate(pending.expression + operand);
      // Standalone consumers may supply a pure calculate callback.
      if (rawOperand === undefined) setDisplay(result);
      setPending(undefined);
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
      setDisplay(operand.startsWith('-') ? operand.slice(1) : '-' + operand);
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
    const value = parseOperand(operand);
    if (value !== undefined) setDisplay(percentageOf(value, pending?.expression ?? ''));
  };

  const handleClear = () => {
    clearDisplay();
    setPending(undefined);
    setWaitingForOperand(false);
  };

  const handleAllClear = () => {
    clearAll();
    setPending(undefined);
    setWaitingForOperand(false);
  };

  return (
    <div className="max-w-md mx-auto">
      <Display value={display} memory={memory} expression={pending?.label} />
      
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
