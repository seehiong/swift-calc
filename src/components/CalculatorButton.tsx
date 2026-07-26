// src/components/CalculatorButton.tsx

import React from 'react';

interface CalculatorButtonProps {
  value: string;
  onClick: (value: string) => void;
  className?: string;
  children?: React.ReactNode;
  disabled?: boolean;
  variant?: 'default' | 'operator' | 'equals' | 'clear' | 'memory' | 'function';
}

export const CalculatorButton: React.FC<CalculatorButtonProps> = ({
  value,
  onClick,
  className = '',
  children,
  disabled = false,
  variant = 'default',
}) => {
  const baseClasses = 'h-12 rounded-xl font-semibold transition-all duration-200 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none text-center flex items-center justify-center select-none';
  
  const variantClasses = {
    default: 'bg-white/60 dark:bg-slate-900/40 text-slate-800 dark:text-slate-200 border border-slate-200/50 dark:border-slate-800/80 hover:bg-white dark:hover:bg-slate-800/60 shadow-sm hover:shadow-md hover:-translate-y-0.5 hover:border-slate-300 dark:hover:border-slate-700/80',
    operator: 'bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white shadow-md hover:shadow-lg hover:-translate-y-0.5 hover:shadow-blue-500/20',
    equals: 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-md hover:shadow-lg hover:-translate-y-0.5 hover:shadow-emerald-500/20',
    clear: 'bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 text-white shadow-md hover:shadow-lg hover:-translate-y-0.5 hover:shadow-rose-500/20',
    memory: 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white shadow-md hover:shadow-lg hover:-translate-y-0.5 hover:shadow-amber-500/20',
    function: 'bg-gradient-to-r from-violet-500 to-fuchsia-600 hover:from-violet-600 hover:to-fuchsia-700 text-white shadow-md hover:shadow-lg hover:-translate-y-0.5 hover:shadow-violet-500/20 text-sm',
  };

  return (
    <button
      onClick={() => onClick(value)}
      disabled={disabled}
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
    >
      {children || value}
    </button>
  );
};