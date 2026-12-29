// src/types/calculator.ts

export type CalculatorMode = 'standard' | 'scientific' | 'graphing' | 'financial' | 'conversion';

export interface CalculationHistory {
  id: string;
  expression: string;
  result: string;
  /** Unrounded operand for reuse. Older records only have formatted text. */
  value?: number;
  /** Decimal digits beyond the precision of value, when needed. */
  operand?: string;
  angleMode?: 'DEG' | 'RAD';
  timestamp: Date;
  mode: CalculatorMode;
}

export type HistoryRecorder = (
  expression: string,
  result: string,
  details?: Pick<CalculationHistory, 'value' | 'operand' | 'angleMode'>,
) => void;

export interface FinancialCalculation {
  type: 'loan' | 'compound' | 'investment';
  principal?: number;
  rate?: number;
  time?: number;
  payment?: number;
  futureValue?: number;
  presentValue?: number;
}

export interface ConversionUnit {
  name: string;
  symbol: string;
  factor: number;
}

export interface ConversionCategory {
  name: string;
  units: ConversionUnit[];
}

export interface GraphFunction {
  id: string;
  expression: string;
  color: string;
  visible: boolean;
}
