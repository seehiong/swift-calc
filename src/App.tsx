// src/App.tsx

import { lazy, Suspense } from 'react';
import { Moon, Sun, Calculator as CalcIcon } from 'lucide-react';
import { useCalculator } from './hooks/useCalculator';
import { ModeSelector } from './components/ModeSelector';
import { StandardCalculator } from './components/calculators/StandardCalculator';
import { ScientificCalculator } from './components/calculators/ScientificCalculator';
import { FinancialCalculator } from './components/calculators/FinancialCalculator';
import { ConversionCalculator } from './components/calculators/ConversionCalculator';
import { History } from './components/History';

// Chart.js is ~200 kB and only the graphing mode needs it, so it is split out
// of the initial bundle and fetched when that tab is first opened.
const GraphingCalculator = lazy(() =>
  import('./components/calculators/GraphingCalculator').then((m) => ({
    default: m.GraphingCalculator,
  })),
);

function App() {
  const calculator = useCalculator();
  const {
    display,
    setDisplay,
    memory,
    memoryText,
    history,
    mode,
    changeMode,
    isDarkMode,
    calculate,
    clearDisplay,
    clearAll,
    memoryAdd,
    memorySubtract,
    memoryRecall,
    memoryClear,
    toggleDarkMode,
    clearHistory,
    recallLastResult,
    addToHistory,
    recallHistoryItem,
    recallVersion,
  } = calculator;

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <div className="min-h-screen transition-colors duration-300 bg-gradient-to-br from-slate-50 via-blue-50/20 to-indigo-50/30 dark:from-slate-950 dark:via-blue-950/10 dark:to-slate-900 text-slate-800 dark:text-slate-100">
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          {/* Header */}
          <header className="flex flex-col sm:flex-row items-center justify-between mb-8 border-b border-slate-200/50 dark:border-slate-800/50 pb-6">
            <div className="flex items-center gap-4 mb-4 sm:mb-0">
              <div className="p-3 bg-blue-500/10 dark:bg-blue-400/10 border border-blue-500/20 dark:border-blue-400/20 rounded-2xl shadow-inner">
                <CalcIcon size={32} className="text-blue-600 dark:text-blue-400 animate-pulse" />
              </div>
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent">
                  SwiftCalc
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Professional calculator suite for all your needs
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={toggleDarkMode}
                className="p-3 rounded-xl border border-slate-200/60 dark:border-slate-800/80 bg-white/70 dark:bg-slate-900/60 backdrop-blur-md text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:scale-105 active:scale-95 transition-all duration-200 shadow-sm"
                title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {isDarkMode ? <Sun size={20} className="text-amber-400" /> : <Moon size={20} className="text-indigo-600" />}
              </button>
              
              <a
                href="https://github.com/seehiong/swift-calc"
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 rounded-xl border border-slate-200/60 dark:border-slate-800/80 bg-white/70 dark:bg-slate-900/60 backdrop-blur-md text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:scale-105 active:scale-95 transition-all duration-200 shadow-sm"
                title="View on GitHub"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482C19.138 20.193 22 16.44 22 12.017 22 6.484 17.522 2 12 2z"/>
                </svg>
              </a>
            </div>
          </header>

          {/* Mode Selector */}
          <ModeSelector currentMode={mode} onModeChange={changeMode} />

          <div className="grid lg:grid-cols-4 gap-8">
            {/* Calculator */}
            <div className="lg:col-span-3 transition-all duration-300">
              {mode === 'standard' && (
                <StandardCalculator
                  addToHistory={addToHistory}
                  recallVersion={recallVersion}
                  display={display}
                  operand={calculator.operand}
                  setDisplay={setDisplay}
                  memory={memory}
                  memoryText={memoryText}
                  calculate={calculate}
                  clearDisplay={clearDisplay}
                  clearAll={clearAll}
                  memoryAdd={memoryAdd}
                  memorySubtract={memorySubtract}
                  memoryRecall={memoryRecall}
                  memoryClear={memoryClear}
                />
              )}

              {mode === 'scientific' && (
                <ScientificCalculator
                  recallVersion={recallVersion}
                  display={display}
                  operand={calculator.operand}
                  setDisplay={setDisplay}
                  memory={memory}
                  memoryText={memoryText}
                  calculate={calculate}
                  clearDisplay={clearDisplay}
                  clearAll={clearAll}
                  recallLastResult={recallLastResult}
                  addToHistory={addToHistory}
                />
              )}

              {mode === 'graphing' && (
                <Suspense
                  fallback={
                    <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                      Loading graph…
                    </div>
                  }
                >
                  <GraphingCalculator calculate={calculate} isDarkMode={isDarkMode} />
                </Suspense>
              )}

              {mode === 'financial' && (
                <FinancialCalculator calculate={calculate} />
              )}

              {mode === 'conversion' && (
                <ConversionCalculator calculate={calculate} />
              )}
            </div>

            {/* History Panel */}
            <div className="lg:col-span-1">
              <History
                history={history}
                onClearHistory={clearHistory}
                onSelectHistoryItem={recallHistoryItem}
              />
            </div>
          </div>

          {/* Footer */}
          <footer className="mt-16 border-t border-slate-200/50 dark:border-slate-800/50 pt-8 text-center text-sm text-slate-500 dark:text-slate-400">
            <p className="mb-2 font-medium">© 2026 SwiftCalc. Built with React, TypeScript & Tailwind CSS.</p>
            <p className="mt-1 text-xs opacity-75">Professional-grade calculator suite for education, business, and personal use.</p>
          </footer>
        </div>
      </div>
    </div>
  );
}

export default App;
