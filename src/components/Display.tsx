// src/components/Display.tsx

import React from 'react';

interface DisplayProps {
  value: string;
  memory: number;
  memoryText?: string;
  expression?: string;
}

export const Display: React.FC<DisplayProps> = ({ value, memory, memoryText, expression }) => {
  return (
    <div className="bg-slate-900 dark:bg-slate-950 text-white p-5 rounded-2xl mb-6 min-h-[100px] flex flex-col justify-end shadow-inner border border-slate-800 dark:border-slate-900 relative overflow-hidden select-all">
      {/* Glossy overlay */}
      <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />
      
      {expression && (
        <div className="text-xs font-mono text-slate-400 dark:text-slate-500 mb-2 overflow-hidden text-ellipsis text-right tracking-wide whitespace-nowrap">
          {expression}
        </div>
      )}
      <div className="text-right z-10">
        <div data-testid="display-value" className="text-3xl sm:text-4xl font-mono font-extrabold overflow-hidden text-ellipsis tracking-tight select-all text-emerald-400 dark:text-emerald-300 drop-shadow-[0_0_8px_rgba(52,211,153,0.3)]">
          {value}
        </div>
        {memory !== 0 && (
          <div className="inline-flex items-center gap-1 text-[10px] font-bold tracking-wider text-blue-400 dark:text-blue-300 bg-blue-500/10 border border-blue-400/20 px-2 py-0.5 rounded-full mt-2">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 dark:bg-blue-300 animate-pulse" />
            M: {memoryText ?? memory}
          </div>
        )}
      </div>
    </div>
  );
};