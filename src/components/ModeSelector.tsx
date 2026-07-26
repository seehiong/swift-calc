// src/components/ModeSelector.tsx

import React from 'react';
import { Calculator, Sigma, TrendingUp, DollarSign, ArrowLeftRight } from 'lucide-react';
import { CalculatorMode } from '../types/calculator';

interface ModeSelectorProps {
  currentMode: CalculatorMode;
  onModeChange: (mode: CalculatorMode) => void;
}

const modes: { id: CalculatorMode; label: string; icon: React.ReactNode }[] = [
  { id: 'standard', label: 'Standard', icon: <Calculator size={18} /> },
  { id: 'scientific', label: 'Scientific', icon: <Sigma size={18} /> },
  { id: 'graphing', label: 'Graphing', icon: <TrendingUp size={18} /> },
  { id: 'financial', label: 'Financial', icon: <DollarSign size={18} /> },
  { id: 'conversion', label: 'Convert', icon: <ArrowLeftRight size={18} /> },
];

export const ModeSelector: React.FC<ModeSelectorProps> = ({ currentMode, onModeChange }) => {
  return (
    <div className="flex flex-wrap gap-2.5 mb-8 p-1.5 bg-slate-100/60 dark:bg-slate-900/50 backdrop-blur-md border border-slate-200/50 dark:border-slate-800/80 rounded-2xl w-fit">
      {modes.map((mode) => (
        <button
          key={mode.id}
          onClick={() => onModeChange(mode.id)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] ${
            currentMode === mode.id
              ? 'bg-gradient-to-r from-blue-500 to-indigo-600 dark:from-blue-600 dark:to-indigo-500 text-white shadow-md shadow-blue-500/10 dark:shadow-none'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <span className={`transition-transform duration-300 ${currentMode === mode.id ? 'scale-110' : 'opacity-85'}`}>
            {mode.icon}
          </span>
          <span className="hidden sm:inline">{mode.label}</span>
        </button>
      ))}
    </div>
  );
};