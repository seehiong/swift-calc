// src/components/History.tsx

import React, { useState } from 'react';
import { History as HistoryIcon, Trash2, Copy, Check } from 'lucide-react';
import { CalculationHistory } from '../types/calculator';

interface HistoryProps {
  history: CalculationHistory[];
  onClearHistory: () => void;
  onSelectHistoryItem: (item: CalculationHistory) => void;
}

export const History: React.FC<HistoryProps> = ({
  history,
  onClearHistory,
  onSelectHistoryItem
}) => {
  const [expandedItem, setExpandedItem] = useState<string | null>(null);
  const [copiedItem, setCopiedItem] = useState<string | null>(null);

  const copyToClipboard = async (text: string, itemId: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedItem(itemId);
      setTimeout(() => setCopiedItem(null), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  if (history.length === 0) {
    return (
      <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-md rounded-2xl shadow-xl border border-slate-200/50 dark:border-slate-800/80 p-6 transition-all duration-300">
        <div className="flex items-center gap-2 mb-4">
          <HistoryIcon size={20} className="text-slate-600 dark:text-slate-400" />
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200">History</h2>
        </div>
        <div className="text-center text-slate-500 dark:text-slate-400 py-8">
          <HistoryIcon size={48} className="mx-auto mb-3 text-slate-300 dark:text-slate-700" />
          <p className="font-medium text-slate-700 dark:text-slate-300">No calculations yet</p>
          <p className="text-sm opacity-85 mt-1">Your calculation history will appear here</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-md rounded-2xl shadow-xl border border-slate-200/50 dark:border-slate-800/80 p-6 transition-all duration-300">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <HistoryIcon size={20} className="text-slate-600 dark:text-slate-400" />
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200">History</h2>
          <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">({history.length})</span>
          <span className="text-xs text-slate-400 dark:text-slate-500 ml-1 hidden sm:inline">(Newest first)</span>
        </div>
        <button
          onClick={onClearHistory}
          className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors border border-transparent hover:border-rose-200 dark:hover:border-rose-800/40"
        >
          <Trash2 size={13} />
          Clear
        </button>
      </div>

      <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
        {history.map((item) => (
          <div
            key={item.id}
            className="border border-slate-200/60 dark:border-slate-800/80 rounded-xl overflow-hidden shadow-sm hover:shadow transition-shadow bg-white/40 dark:bg-slate-950/20"
          >
            <div className="p-3.5 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors group">
              <div className="flex justify-between items-start">
                <button
                  onClick={() => onSelectHistoryItem(item)}
                  className="flex-1 min-w-0 text-left cursor-pointer"
                  title="Click to load result to display"
                >
                  <div className={`text-xs font-mono text-slate-500 dark:text-slate-400 ${expandedItem === item.id ? 'break-all' : 'truncate'}`}>
                    {item.expression}
                  </div>
                  <div className="font-mono font-bold text-lg text-blue-600 dark:text-blue-400 mt-1 select-all">
                    = {item.result}
                  </div>
                </button>
                <div className="flex items-start gap-2 ml-2 flex-shrink-0">
                  <button
                    onClick={() => copyToClipboard(item.result, item.id)}
                    className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/30 rounded-lg transition-colors border border-transparent hover:border-blue-100 dark:hover:border-blue-900/50"
                    title="Copy result"
                  >
                    {copiedItem === item.id ? (
                      <Check size={14} className="text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy size={14} />
                    )}
                  </button>
                  <div className="text-right flex flex-col items-end gap-1.5">
                    <div className="bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 rounded text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider border border-slate-200/40 dark:border-slate-700/60">
                      {item.mode}{item.angleMode && ` · ${item.angleMode}`}
                    </div>
                    <div className="text-[10px] text-slate-400 dark:text-slate-500 whitespace-nowrap">
                      {item.timestamp.toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Expand/Collapse button for long expressions */}
            {item.expression.length > 50 && (
              <button
                onClick={() => setExpandedItem(expandedItem === item.id ? null : item.id)}
                className="w-full px-3 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 border-t border-slate-200/60 dark:border-slate-800/80 transition-colors"
              >
                {expandedItem === item.id ? 'Show less' : 'Show more'}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
