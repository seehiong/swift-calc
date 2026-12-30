// src/components/calculators/ScientificCalculator.tsx

import React, { useEffect, useState } from 'react';
import { CalculatorButton } from '../CalculatorButton';
import { Display } from '../Display';
import { autoCloseParens, tagPercentageBase, toMathJs } from '../../utils/expression';
import { evaluate } from '../../utils/mathjs';
import { bignumber, evaluateDecimal, parseOperand, percentValue, stripGroupSeparators } from '../../utils/numbers';
import type { HistoryRecorder } from '../../types/calculator';
import { recordCalculation } from '../../utils/history';

// Each open parenthesis has its own pending operators and percentage base.
// The active operand stays in the display, including a just-closed group.
const emptyGroup = { expression: '', label: '' };
type EntryState = 'initial' | 'editing' | 'operator' | 'signed' | 'complete' | 'group' | 'result';

interface ScientificCalculatorProps {
  display: string;
  operand?: string;
  setDisplay: (value: string) => void;
  memory: number;
  memoryText?: string;
  calculate: (expression: string, output?: 'display' | 'operand') => string;
  clearDisplay: () => void;
  clearAll: () => void;
  recallLastResult: () => void;
  addToHistory: HistoryRecorder;
  recallVersion?: number;
}

export const ScientificCalculator: React.FC<ScientificCalculatorProps> = ({
  display,
  operand: rawOperand,
  setDisplay,
  memory,
  memoryText,
  calculate,
  clearDisplay,
  clearAll,
  recallLastResult,
  addToHistory,
  recallVersion,
}) => {
  const operand = rawOperand ?? display;
  const [groups, setGroups] = useState([emptyGroup]);
  const openParenCount = groups.length - 1;
  const { expression, label } = groups[openParenCount];
  const displayExpression = groups.map(group => group.label).join('(');
  const [isInverse, setIsInverse] = useState(false);
  const [angleMode, setAngleMode] = useState<'DEG' | 'RAD'>('DEG');
  const [entry, setEntry] = useState<EntryState>(display === '0' ? 'initial' : 'result');
  // An immediate key replaces the operand with a number. Retain the source
  // separately so a later operator, group or function can include it.
  const [source, setSource] = useState<string>();
  const operandLabel = source ?? display;
  const standalone = openParenCount === 0 && !expression;
  const hasOperand = entry !== 'initial' && entry !== 'operator' && entry !== 'result' && display !== 'Error';

  useEffect(() => {
    if (!recallVersion) return;
    setGroups([emptyGroup]);
    setSource(undefined);
    setEntry('result');
    setIsInverse(false);
  }, [recallVersion]);

  const pendingOperator = (op: string) => {
    // The sign and an implicit coefficient both belong to the power base.
    // Group just this operand so earlier operators keep their precedence.
    const power = op === '^';
    const groupLabel = power && entry !== 'group'
      && (operandLabel.startsWith('-') || parseOperand(operandLabel) === undefined);
    return {
      expression: expression + (power ? `(${operand})` : operand) + ' ' + op + ' ',
      label: label + (groupLabel ? `(${operandLabel})` : operandLabel) + ' ' + op + ' ',
    };
  };

  const inputNumber = (num: string) => {
    if (entry === 'group') inputOperator('*');
    const current = entry === 'editing' || entry === 'initial' ? display : '';
    const exponent = current.indexOf('E');
    if (num === '.' && current.slice(exponent + 1).includes('.')) return;
    setSource(undefined);
    if (num === '.' && !current) setDisplay('0.');
    else setDisplay(current === '0' && num !== '.' ? num : current + num);
    setEntry('editing');
  };

  const inputOperator = (op: string) => {
    setGroups([...groups.slice(0, -1), pendingOperator(op)]);
    setSource(undefined);
    setEntry('operator');
  };

  const inputOpenParenthesis = () => {
    if (openParenCount >= 15) return; // Prevent excessive nesting

    const parent = hasOperand ? pendingOperator('*') : groups[openParenCount];
    setGroups([...groups.slice(0, -1), parent, emptyGroup]);
    setSource(undefined);
    setDisplay('');
    setEntry('initial');
  };

  const inputCloseParenthesis = () => {
    if (openParenCount === 0) return; // No matching open parenthesis

    const value = entry === 'operator' ? '' : operand;
    setDisplay('(' + expression + value + ')');
    setSource('(' + label + (entry === 'operator' ? '' : operandLabel) + ')');
    setGroups(groups.slice(0, -1));
    setEntry('group');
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
    const newDisplay = functionName + '(' + operand + ')';
    setDisplay(newDisplay);
    setSource(functionName + '(' + operandLabel + ')');

    setEntry('complete');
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
    if (entry !== 'editing' && entry !== 'signed') return;
    if (!/^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(display)) return;
    setDisplay(display + 'E');
    setSource(undefined);
    setEntry('editing');
  };

  const inputFactorial = () => {
    // The sign key belongs to the operand. Keep a separate binary minus
    // outside the factorial, as in 0 - 3! versus (-3)!.
    const factorial = (value: string) => /^\d+(?:\.\d+)?$/.test(value) ? value + '!' : '(' + value + ')!';
    setDisplay(factorial(operand));
    setSource(factorial(operandLabel));
    setEntry('complete');
  };

  const inputConstant = (constant: string) => {
    // Keep a coefficient and its constant together for postfix functions
    // such as (2π)². A typed zero is a coefficient too.
    if (entry === 'editing' || entry === 'signed') {
      setDisplay(operand + constant);
      setSource(operandLabel + constant);
    } else {
      if (hasOperand) inputOperator('*');
      setDisplay(constant);
      setSource(undefined);
    }
    setEntry('complete');
  };

  const performCalculation = () => {
    if (standalone && entry === 'result') return;
    const pending = groups.map(group => group.expression).join('(');
    const fullExpression = toMathJs(autoCloseParens(pending + operand, openParenCount), angleMode);

    const result = calculate(fullExpression, rawOperand === undefined ? 'display' : 'operand');
    // Bare numbers can still set Ans. They do not represent a new operation.
    if (!standalone || parseOperand(operand) === undefined || operand.includes('E')) {
      const historyExpression = autoCloseParens(displayExpression + operandLabel, openParenCount);
      recordCalculation(addToHistory, historyExpression, result, angleMode);
    }

    setGroups([emptyGroup]);
    setSource(undefined);
    setEntry('result');
  };

  const calculateImmediate = (input: string, original: string) => {
    const result = calculate(toMathJs(input, angleMode), rawOperand === undefined ? 'display' : 'operand');
    if (standalone) recordCalculation(addToHistory, original, result, angleMode);
    // This operand is now fixed, even if the user switches angles before '='.
    const evaluatedTrig = /(?:sin|cos|tan)(?:⁻¹)?\(/.test(operand);
    const evaluatedLabel = evaluatedTrig ? `${original} [${angleMode}]` : original;
    setSource(result === 'Error' ? undefined : evaluatedLabel);
    // When the hook owns the numeric operand, keep its unformatted result.
    if (rawOperand === undefined) setDisplay(result);
  };

  // Evaluate the current operand or percentage base without updating Ans
  // or using a rounded display string as an intermediate value.
  const numericValue = (input: string) => {
    const converted = stripGroupSeparators(toMathJs(input, angleMode));
    const decimal = evaluateDecimal(converted);
    const value = decimal?.toNumber() ?? evaluate(converted);
    if (typeof value !== 'number' || !Number.isFinite(value)) throw new RangeError();
    return decimal ?? bignumber(value);
  };

  const handleSpecialFunction = (func: string) => {
    try {
      switch (func) {
        case 'x²':
          calculateImmediate(`(${operand})^2`, entry === 'group' ? operandLabel + '²' : `(${operandLabel})²`);
          break;
        case '√':
          calculateImmediate(`sqrt(${operand})`, `√(${operandLabel})`);
          break;
        case '1/x': {
          const value = numericValue(operand);
          // A decimal reciprocal avoids turning 1 / 1e-9 into 999999999.9999999.
          calculateImmediate(bignumber(1).div(value).toString(), `1/(${operandLabel})`);
          break;
        }
        case '%': {
          // + and - use the entire left side of this group. Multiplication,
          // division and a standalone percent use a plain fraction.
          const relative = expression.endsWith(' + ') || expression.endsWith(' - ');
          const base = relative ? numericValue(expression.slice(0, -3)) : bignumber(1);
          const percentage = percentValue(numericValue(operand), base);
          // The percentage and its trig base must use the same angle setting,
          // even if the user switches modes before finishing the expression.
          if (relative && /(?:sin|cos|tan)(?:⁻¹)?\(/.test(expression)) {
            const operator = expression.slice(-3);
            setGroups([...groups.slice(0, -1), {
              expression: String(base) + operator,
              label: tagPercentageBase(label.slice(0, -3), angleMode) + operator,
            }]);
          }
          calculateImmediate(percentage, operandLabel + '%');
          break;
        }
        case '±':
          // While an exponent is being entered, the sign belongs to the
          // exponent (2E-3), not the mantissa, matching hardware behaviour.
          if (entry === 'editing' && display.includes('E')) {
            const [mantissa, exponent] = display.split('E');
            setDisplay(mantissa + 'E' + (exponent.startsWith('-') ? exponent.slice(1) : '-' + exponent));
            return;
          }
          setDisplay(operand.startsWith('-') ? operand.slice(1) : '-' + operand);
          setSource(operandLabel.startsWith('-') ? operandLabel.slice(1) : '-' + operandLabel);
          setEntry('signed');
          return;
        case '|x|':
          calculateImmediate(`abs(${operand})`, `|${operandLabel}|`);
          break;
        default:
          return;
      }
    } catch {
      setSource(undefined);
      setDisplay('Error');
    }
    setEntry('complete');
  };

  const handleClear = () => {
    clearDisplay();
    setSource(undefined);
    setGroups([emptyGroup]);
    setEntry('initial');
  };

  const handleAllClear = () => {
    clearAll();
    setSource(undefined);
    setGroups([emptyGroup]);
    setEntry('initial');
    setIsInverse(false);
  };

  // A formula can contain a long decimal operand such as 1/3. Render its
  // original label while retaining the full expression for evaluation.
  const formula = entry === 'group' || (entry === 'complete' && parseOperand(operand) === undefined);
  const visible = formula ? operandLabel : display;
  const fullDisplayExpression = displayExpression + (entry === 'editing' || entry === 'group' ? visible : '');
  return (
    <div className="max-w-2xl mx-auto">
      <Display value={visible} memory={memory} memoryText={memoryText} expression={fullDisplayExpression} />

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
          const newDisplay = display === 'Error' ? '0' : display.slice(0, -1) || '0';
          setSource(undefined);
          setDisplay(newDisplay);
          setEntry(newDisplay === '0' ? 'initial' : 'editing');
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
        <CalculatorButton value="Ans" onClick={() => {
          recallLastResult();
          setSource(undefined);
          setEntry('complete');
        }} variant="function">Ans</CalculatorButton>
        <CalculatorButton value="mod" onClick={() => inputOperator('mod')} variant="function">mod</CalculatorButton>
        <CalculatorButton value="Rand" onClick={() => {
          setDisplay(Math.random().toString());
          setSource(undefined);
          setEntry('complete');
        }} variant="function">Rand</CalculatorButton>

        {/* Row 7 */}
        <CalculatorButton value="0" onClick={() => inputNumber('0')} className="col-span-2">0</CalculatorButton>
        <CalculatorButton value="." onClick={() => inputNumber('.')}>.</CalculatorButton>
        <CalculatorButton value="abs" onClick={() => handleSpecialFunction('|x|')} variant="function">|x|</CalculatorButton>
      </div>
    </div>
  );
};
