// src/components/calculators/ScientificCalculator.tsx

import React, { useState } from 'react';
import { CalculatorButton } from '../CalculatorButton';
import { Display } from '../Display';
import { autoCloseParens, toMathJs } from '../../utils/expression';
import { bignumber, parseOperand, percentageOf } from '../../utils/numbers';

interface ScientificCalculatorProps {
  display: string;
  operand?: string;
  setDisplay: (value: string) => void;
  memory: number;
  calculate: (expression: string) => string;
  clearDisplay: () => void;
  clearAll: () => void;
  recallLastResult: () => void;
  addToHistory: (expression: string, result: string) => void;
}

export const ScientificCalculator: React.FC<ScientificCalculatorProps> = ({
  display,
  operand: rawOperand,
  setDisplay,
  memory,
  calculate,
  clearDisplay,
  clearAll,
  recallLastResult,
  addToHistory,
}) => {
  const operand = rawOperand ?? display;
  const [expression, setExpression] = useState('');
  const [displayExpression, setDisplayExpression] = useState('');
  const [openParenCount, setOpenParenCount] = useState(0);
  const [isInverse, setIsInverse] = useState(false);
  const [angleMode, setAngleMode] = useState<'DEG' | 'RAD'>('DEG');
  const [waitingForOperand, setWaitingForOperand] = useState(false);

  const inputNumber = (num: string) => {
    if (waitingForOperand) {
      setDisplay(num);
      setWaitingForOperand(false);
    } else {
      if (num === '.' && display.includes('.')) {
        return; // Don't add multiple decimal points
      }
      if (display === '0' && num !== '.') {
        setDisplay(num);
      } else {
        setDisplay(display + num);
      }
    }
  };

  const inputOperator = (op: string) => {
    // Add current display to both expression and display expression
    const newExpression = expression + operand + ' ' + op + ' ';
    const newDisplayExpression = displayExpression + display + ' ' + op + ' ';

    setExpression(newExpression);
    setDisplayExpression(newDisplayExpression);
    setWaitingForOperand(true);
  };

  const inputOpenParenthesis = () => {
    if (openParenCount >= 15) return; // Prevent excessive nesting

    // If there's a number in display and we're not waiting for operand, add multiplication
    if (!waitingForOperand && display !== '0' && display !== '') {
      const newExpression = expression + operand + ' * (';
      const newDisplayExpression = displayExpression + display + ' * (';
      setExpression(newExpression);
      setDisplayExpression(newDisplayExpression);
    } else {
      // Just add the opening parenthesis
      setExpression(prev => prev + '(');
      setDisplayExpression(prev => prev + '(');
    }

    setOpenParenCount(openParenCount + 1);
    setDisplay('');
    setWaitingForOperand(false);
  };

  const inputCloseParenthesis = () => {
    if (openParenCount === 0) return; // No matching open parenthesis

    // Add current display to expressions, then add closing parenthesis
    const newExpression = expression + (waitingForOperand ? '' : operand) + ')';
    const newDisplayExpression = displayExpression + (waitingForOperand ? '' : display) + ')';

    setExpression(newExpression);
    setDisplayExpression(newDisplayExpression);
    setOpenParenCount(openParenCount - 1);
    setDisplay('');
    setWaitingForOperand(true);
  };
  const inputFunction = (func: string) => {
    let functionName = func;

    if (isInverse) {
      switch (func) {
        case 'sin':
          functionName = 'sin⁻¹';
          break;
        case 'cos':
          functionName = 'cos⁻¹';
          break;
        case 'tan':
          functionName = 'tan⁻¹';
          break;
        case 'log':
          functionName = '10^';
          break;
        case 'ln':
          functionName = 'e^';
          break;
      }
    }

    // Always wrap the current display in the new function
    const newDisplay = functionName + '(' + display + ')';
    setDisplay(newDisplay);

    setWaitingForOperand(true);
    setIsInverse(false);
  };

  /**
   * Enter scientific notation, e.g. 2 EXP 5 -> "2E5" -> 2 x 10^5.
   *
   * Uppercase E is the exponent token, kept distinct from the lowercase e
   * constant as on TI and Casio hardware. One E per number, and it needs a
   * mantissa to attach to.
   */
  const inputExponent = () => {
    if (display.includes('E') || display === '' || waitingForOperand) return;
    setDisplay(display + 'E');
  };

  const inputFactorial = () => {
    setDisplay(display + '!');
    setWaitingForOperand(true);
  };

  const inputConstant = (constant: string) => {
    if (waitingForOperand || display === '0') {
      setDisplay(constant);
      setWaitingForOperand(false);
    } else {
      setDisplay(display + constant);
    }
  };

  const performCalculation = () => {
    let fullExpression = expression + operand;

    if (fullExpression.trim() === '') {
      fullExpression = display;
    }

    fullExpression = toMathJs(autoCloseParens(fullExpression, openParenCount), angleMode);

    // Use the display expression for history, but calculate with the mathjs expression
    const historyExpression = displayExpression + display || display;
    const result = calculate(fullExpression);

    // Update history with user-friendly expression
    if (result !== 'Error') {
      addToHistory(historyExpression, result);
    }

    setExpression('');
    setDisplayExpression('');
    setOpenParenCount(0);
    setWaitingForOperand(true);
  };

  const calculateImmediate = (input: string) => {
    const result = calculate(input);
    // When the hook owns the numeric operand, keep its unformatted result.
    if (rawOperand === undefined) setDisplay(result);
  };

  const handleSpecialFunction = (func: string) => {
    let result: string | undefined;

    try {
      switch (func) {
        case 'x²':
          calculateImmediate(`(${operand})^2`);
          break;
        case '√':
          calculateImmediate(`sqrt(${operand})`);
          break;
        case '1/x': {
          const value = parseOperand(operand);
          // A decimal reciprocal avoids turning 1 / 1e-9 into 999999999.9999999.
          calculateImmediate(value === undefined || value === 0
            ? `1/(${operand})`
            : bignumber(1).div(value).toNumber().toString());
          break;
        }
        case '%': {
          const value = parseOperand(operand);
          if (value === undefined) return;
          result = percentageOf(value, expression);
          break;
        }
        case 'EXP':
          inputExponent();
          return;
        case '±':
          // While an exponent is being entered, the sign belongs to the
          // exponent (2E-3), not the mantissa, matching hardware behaviour.
          if (display.includes('E')) {
            const [mantissa, exponent] = display.split('E');
            result =
              mantissa + 'E' + (exponent.startsWith('-') ? exponent.slice(1) : '-' + exponent);
            setDisplay(result);
            return;
          }
          result = operand.startsWith('-') ? operand.slice(1) : '-' + operand;
          break;
        case '|x|':
          result = Math.abs(parseFloat(display)).toString();
          break;
        default:
          return;
      }

      if (result !== undefined) setDisplay(result);
      setWaitingForOperand(true);
    } catch {
      setDisplay('Error');
    }
  };

  const handleClear = () => {
    clearDisplay();
    setExpression('');
    setDisplayExpression('');
    setOpenParenCount(0);
    setWaitingForOperand(false);
  };

  const handleAllClear = () => {
    clearAll();
    setExpression('');
    setDisplayExpression('');
    setOpenParenCount(0);
    setWaitingForOperand(false);
    setIsInverse(false);
  };

  // Show the display expression with current input
  const fullDisplayExpression = displayExpression + (waitingForOperand ? '' : display);
  return (
    <div className="max-w-2xl mx-auto">
      <Display value={display} memory={memory} expression={fullDisplayExpression} />

      {/* Mode indicators */}
      <div className="flex gap-2 mb-4 text-xs font-semibold">
        <button
          onClick={() => setAngleMode(angleMode === 'DEG' ? 'RAD' : 'DEG')}
          className={`px-3 py-1.5 rounded-lg transition-all duration-200 hover:scale-102 active:scale-98 ${angleMode === 'DEG' ? 'bg-blue-500 text-white shadow-md shadow-blue-500/10' : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300/30 dark:border-slate-700/30'}`}
        >
          {angleMode}
        </button>
        <button
          onClick={() => setIsInverse(!isInverse)}
          className={`px-3 py-1.5 rounded-lg transition-all duration-200 hover:scale-102 active:scale-98 ${isInverse ? 'bg-purple-500 text-white shadow-md shadow-purple-500/10' : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300/30 dark:border-slate-700/30'}`}
        >
          INV
        </button>
        {openParenCount > 0 && (
          <div className="px-3 py-1.5 bg-amber-100 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200/50 dark:border-amber-900/50 rounded-lg text-[10px] tracking-wide uppercase font-bold flex items-center">
            {openParenCount} open paren{openParenCount > 1 ? 's' : ''}
          </div>
        )}
      </div>

      <div className="grid grid-cols-6 gap-2">
        {/* Row 1 - Functions */}
        <CalculatorButton value="sin" onClick={() => inputFunction('sin')} variant="function">
          {isInverse ? 'sin⁻¹' : 'sin'}
        </CalculatorButton>
        <CalculatorButton value="cos" onClick={() => inputFunction('cos')} variant="function">
          {isInverse ? 'cos⁻¹' : 'cos'}
        </CalculatorButton>
        <CalculatorButton value="tan" onClick={() => inputFunction('tan')} variant="function">
          {isInverse ? 'tan⁻¹' : 'tan'}
        </CalculatorButton>
        <CalculatorButton value="log" onClick={() => inputFunction('log')} variant="function">
          {isInverse ? '10ˣ' : 'log'}
        </CalculatorButton>
        <CalculatorButton value="ln" onClick={() => inputFunction('ln')} variant="function">
          {isInverse ? 'eˣ' : 'ln'}
        </CalculatorButton>
        <CalculatorButton value="x!" onClick={inputFactorial} variant="function">x!</CalculatorButton>

        {/* Row 2 - Powers and roots */}
        <CalculatorButton value="π" onClick={() => inputConstant('π')} variant="function">π</CalculatorButton>
        <CalculatorButton value="e" onClick={() => inputConstant('e')} variant="function">e</CalculatorButton>
        <CalculatorButton value="x²" onClick={() => handleSpecialFunction('x²')} variant="function">x²</CalculatorButton>
        <CalculatorButton value="√" onClick={() => handleSpecialFunction('√')} variant="function">√x</CalculatorButton>
        <CalculatorButton value="^" onClick={() => inputOperator('^')} variant="function">xʸ</CalculatorButton>
        <CalculatorButton value="(" onClick={inputOpenParenthesis} variant="operator">(</CalculatorButton>

        {/* Row 3 */}
        <CalculatorButton value="AC" onClick={handleAllClear} variant="clear">AC</CalculatorButton>
        <CalculatorButton value="C" onClick={handleClear} variant="clear">C</CalculatorButton>
        <CalculatorButton value=")" onClick={inputCloseParenthesis} variant="operator">)</CalculatorButton>
        <CalculatorButton value="/" onClick={() => inputOperator('/')} variant="operator">÷</CalculatorButton>
        <CalculatorButton value="*" onClick={() => inputOperator('*')} variant="operator">×</CalculatorButton>
        <CalculatorButton value="DEL" onClick={() => {
          const newDisplay = display.slice(0, -1) || '0';
          setDisplay(newDisplay);
          if (newDisplay === '0') setWaitingForOperand(false);
        }} variant="clear">DEL</CalculatorButton>

        {/* Row 4 */}
        <CalculatorButton value="7" onClick={() => inputNumber('7')}>7</CalculatorButton>
        <CalculatorButton value="8" onClick={() => inputNumber('8')}>8</CalculatorButton>
        <CalculatorButton value="9" onClick={() => inputNumber('9')}>9</CalculatorButton>
        <CalculatorButton value="-" onClick={() => inputOperator('-')} variant="operator">−</CalculatorButton>
        <CalculatorButton value="%" onClick={() => handleSpecialFunction('%')} variant="operator">%</CalculatorButton>
        <CalculatorButton value="1/x" onClick={() => handleSpecialFunction('1/x')} variant="function">1/x</CalculatorButton>

        {/* Row 5 */}
        <CalculatorButton value="4" onClick={() => inputNumber('4')}>4</CalculatorButton>
        <CalculatorButton value="5" onClick={() => inputNumber('5')}>5</CalculatorButton>
        <CalculatorButton value="6" onClick={() => inputNumber('6')}>6</CalculatorButton>
        <CalculatorButton value="+" onClick={() => inputOperator('+')} variant="operator">+</CalculatorButton>
        <CalculatorButton value="±" onClick={() => handleSpecialFunction('±')} variant="operator">±</CalculatorButton>
        <CalculatorButton value="EXP" onClick={inputExponent} variant="function">EXP</CalculatorButton>

        {/* Row 6 */}
        <CalculatorButton value="1" onClick={() => inputNumber('1')}>1</CalculatorButton>
        <CalculatorButton value="2" onClick={() => inputNumber('2')}>2</CalculatorButton>
        <CalculatorButton value="3" onClick={() => inputNumber('3')}>3</CalculatorButton>
        <CalculatorButton value="=" onClick={performCalculation} variant="equals" className="row-span-2">=</CalculatorButton>
        <CalculatorButton value="Ans" onClick={recallLastResult} variant="function">Ans</CalculatorButton>
        <CalculatorButton value="mod" onClick={() => inputOperator('mod')} variant="function">mod</CalculatorButton>
        <CalculatorButton value="Rand" onClick={() => {
          setDisplay(Math.random().toString());
          setWaitingForOperand(true);
        }} variant="function">Rand</CalculatorButton>

        {/* Row 7 */}
        <CalculatorButton value="0" onClick={() => inputNumber('0')} className="col-span-2">0</CalculatorButton>
        <CalculatorButton value="." onClick={() => {
          if (waitingForOperand) {
            setDisplay('0.');
            setWaitingForOperand(false);
          } else if (!display.includes('.')) {
            setDisplay(display + '.');
          }
        }}>.</CalculatorButton>
        <CalculatorButton value="abs" onClick={() => handleSpecialFunction('|x|')} variant="function">|x|</CalculatorButton>
      </div>
    </div>
  );
};
