// src/components/calculators/FinancialCalculator.tsx

import React, { useState } from 'react';
import { DollarSign, TrendingUp, PiggyBank } from 'lucide-react';
import { calculateLoan, calculateCompound, calculateInvestment, formatMoney } from '../../utils/financial';

interface FinancialCalculatorProps {
  calculate: (expression: string) => string;
}

export const FinancialCalculator: React.FC<FinancialCalculatorProps> = () => {
  const [activeTab, setActiveTab] = useState<'loan' | 'compound' | 'investment'>('loan');
  
  // Loan Calculator State
  const [loanPrincipal, setLoanPrincipal] = useState('');
  const [loanRate, setLoanRate] = useState('');
  const [loanTerm, setLoanTerm] = useState('');
  const [loan, setLoan] = useState<ReturnType<typeof calculateLoan>>();

  // Compound Interest State
  const [compoundPrincipal, setCompoundPrincipal] = useState('');
  const [compoundRate, setCompoundRate] = useState('');
  const [compoundTime, setCompoundTime] = useState('');
  const [compoundFrequency, setCompoundFrequency] = useState('12');
  const [compound, setCompound] = useState<ReturnType<typeof calculateCompound>>();

  // Investment State
  const [investmentInitial, setInvestmentInitial] = useState('');
  const [investmentMonthly, setInvestmentMonthly] = useState('');
  const [investmentRate, setInvestmentRate] = useState('');
  const [investmentYears, setInvestmentYears] = useState('');
  const [investment, setInvestment] = useState<ReturnType<typeof calculateInvestment>>();

  // Editing invalidates both the main amount and its entire breakdown.
  const updateLoanField = (setter: (value: string) => void) => (value: string) => {
    setter(value);
    setLoan(undefined);
  };

  const updateCompoundField = (setter: (value: string) => void) => (value: string) => {
    setter(value);
    setCompound(undefined);
  };

  const updateInvestmentField = (setter: (value: string) => void) => (value: string) => {
    setter(value);
    setInvestment(undefined);
  };

  const tabs = [
    { id: 'loan', label: 'Loan/Mortgage', icon: <DollarSign size={20} />, activeColorClass: 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/10' },
    { id: 'compound', label: 'Compound Interest', icon: <TrendingUp size={20} />, activeColorClass: 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-500/10' },
    { id: 'investment', label: 'Investment', icon: <PiggyBank size={20} />, activeColorClass: 'bg-gradient-to-r from-purple-500 to-fuchsia-600 text-white shadow-md shadow-purple-500/10' }
  ] as const;

  return (
    <div className="space-y-6">
      {/* Selector Pill Bar */}
      <div className="flex p-1.5 bg-white/60 dark:bg-slate-900/40 backdrop-blur-md rounded-2xl border border-slate-200/50 dark:border-slate-800/80 gap-1.5 overflow-x-auto shadow-inner">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const activeColorClass = tab.activeColorClass;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2.5 px-4.5 py-2.5 rounded-xl font-bold text-sm transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] ${
                isActive
                  ? activeColorClass
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {tab.icon}
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Loan Calculator */}
      {activeTab === 'loan' && (
        <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-md p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/80 shadow-md">
          <h3 className="text-xl font-extrabold mb-5 flex items-center gap-2.5 text-emerald-600 dark:text-emerald-400">
            <DollarSign size={24} />
            Loan Payment Calculator
          </h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4.5">
              <div>
                <label htmlFor="loan-amount" className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-2 uppercase tracking-wide">
                  Loan Amount ($)
                </label>
                <input
                  id="loan-amount"
                  type="number"
                  value={loanPrincipal}
                  onChange={(e) => updateLoanField(setLoanPrincipal)(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white/70 dark:bg-slate-950/60 border border-slate-300 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 transition-all duration-200"
                  placeholder="250000"
                />
              </div>
              <div>
                <label htmlFor="loan-rate" className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-2 uppercase tracking-wide">
                  Annual Interest Rate (%)
                </label>
                <input
                  id="loan-rate"
                  type="number"
                  step="0.01"
                  value={loanRate}
                  onChange={(e) => updateLoanField(setLoanRate)(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white/70 dark:bg-slate-950/60 border border-slate-300 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 transition-all duration-200"
                  placeholder="3.5"
                />
              </div>
              <div>
                <label htmlFor="loan-term" className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-2 uppercase tracking-wide">
                  Loan Term (years)
                </label>
                <input
                  id="loan-term"
                  type="number"
                  value={loanTerm}
                  onChange={(e) => updateLoanField(setLoanTerm)(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white/70 dark:bg-slate-950/60 border border-slate-300 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 transition-all duration-200"
                  placeholder="30"
                />
              </div>
              <button
                onClick={() => setLoan(calculateLoan(loanPrincipal, loanRate, loanTerm))}
                className="w-full px-4 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-xl font-bold text-sm transition-all duration-200 shadow-md hover:shadow-emerald-500/10 active:scale-98"
              >
                Calculate Payment
              </button>
            </div>
            <div className="bg-slate-50/50 dark:bg-slate-950/40 p-5 rounded-2xl border border-slate-200/40 dark:border-slate-850/50 flex flex-col justify-center min-h-[180px]">
              <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Monthly Payment</h4>
              <div data-testid="loan-payment-result" className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 drop-shadow-[0_0_8px_rgba(16,185,129,0.15)]">
                {typeof loan === 'object' ? formatMoney(loan.payment) : loan ?? '$0.00'}
              </div>
              {typeof loan === 'object' && (
                <div className="mt-4 text-xs space-y-1.5 border-t border-slate-200/50 dark:border-slate-800/50 pt-3 text-slate-600 dark:text-slate-400">
                  <p className="flex justify-between"><span>Total Interest:</span> <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{formatMoney(loan.interest, true)}</span></p>
                  <p className="flex justify-between"><span>Total Paid:</span> <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{formatMoney(loan.paid, true)}</span></p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Compound Interest Calculator */}
      {activeTab === 'compound' && (
        <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-md p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/80 shadow-md">
          <h3 className="text-xl font-extrabold mb-5 flex items-center gap-2.5 text-blue-600 dark:text-blue-400">
            <TrendingUp size={24} />
            Compound Interest Calculator
          </h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4.5">
              <div>
                <label htmlFor="compound-amount" className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-2 uppercase tracking-wide">
                  Principal Amount ($)
                </label>
                <input
                  id="compound-amount"
                  type="number"
                  value={compoundPrincipal}
                  onChange={(e) => updateCompoundField(setCompoundPrincipal)(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white/70 dark:bg-slate-950/60 border border-slate-300 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 transition-all duration-200"
                  placeholder="10000"
                />
              </div>
              <div>
                <label htmlFor="compound-rate" className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-2 uppercase tracking-wide">
                  Annual Interest Rate (%)
                </label>
                <input
                  id="compound-rate"
                  type="number"
                  step="0.01"
                  value={compoundRate}
                  onChange={(e) => updateCompoundField(setCompoundRate)(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white/70 dark:bg-slate-950/60 border border-slate-300 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 transition-all duration-200"
                  placeholder="5"
                />
              </div>
              <div>
                <label htmlFor="compound-time" className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-2 uppercase tracking-wide">
                  Time (years)
                </label>
                <input
                  id="compound-time"
                  type="number"
                  value={compoundTime}
                  onChange={(e) => updateCompoundField(setCompoundTime)(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white/70 dark:bg-slate-950/60 border border-slate-300 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 transition-all duration-200"
                  placeholder="10"
                />
              </div>
              <div>
                <label htmlFor="compound-freq" className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-2 uppercase tracking-wide">
                  Compounding Frequency
                </label>
                <select
                  id="compound-freq"
                  value={compoundFrequency}
                  onChange={(e) => updateCompoundField(setCompoundFrequency)(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white/70 dark:bg-slate-955/60 border border-slate-300 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 text-slate-800 dark:text-slate-100 transition-all duration-200"
                >
                  <option value="1">Annually</option>
                  <option value="2">Semi-annually</option>
                  <option value="4">Quarterly</option>
                  <option value="12">Monthly</option>
                  <option value="365">Daily</option>
                </select>
              </div>
              <button
                onClick={() => setCompound(calculateCompound(compoundPrincipal, compoundRate, compoundTime, compoundFrequency))}
                className="w-full px-4 py-3.5 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white rounded-xl font-bold text-sm transition-all duration-200 shadow-md hover:shadow-blue-500/10 active:scale-98"
              >
                Calculate
              </button>
            </div>
            <div className="bg-slate-50/50 dark:bg-slate-950/40 p-5 rounded-2xl border border-slate-200/40 dark:border-slate-850/50 flex flex-col justify-center min-h-[180px]">
              <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Final Amount</h4>
              <div data-testid="compound-interest-result" className="text-3xl font-extrabold text-blue-600 dark:text-blue-400 drop-shadow-[0_0_8px_rgba(59,130,246,0.15)]">
                {typeof compound === 'object' ? formatMoney(compound.balance) : compound ?? '$0.00'}
              </div>
              {typeof compound === 'object' && (
                <div className="mt-4 text-xs space-y-1.5 border-t border-slate-200/50 dark:border-slate-800/50 pt-3 text-slate-600 dark:text-slate-400">
                  <p className="flex justify-between"><span>Interest Earned:</span> <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{formatMoney(compound.interest, true)}</span></p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Investment Calculator */}
      {activeTab === 'investment' && (
        <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-md p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/80 shadow-md">
          <h3 className="text-xl font-extrabold mb-5 flex items-center gap-2.5 text-purple-600 dark:text-purple-400">
            <PiggyBank size={24} />
            Investment Calculator
          </h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4.5">
              <div>
                <label htmlFor="invest-initial" className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-2 uppercase tracking-wide">
                  Initial Investment ($)
                </label>
                <input
                  id="invest-initial"
                  type="number"
                  value={investmentInitial}
                  onChange={(e) => updateInvestmentField(setInvestmentInitial)(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white/70 dark:bg-slate-950/60 border border-slate-300 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 transition-all duration-200"
                  placeholder="5000"
                />
              </div>
              <div>
                <label htmlFor="invest-monthly" className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-2 uppercase tracking-wide">
                  Monthly Contribution ($)
                </label>
                <input
                  id="invest-monthly"
                  type="number"
                  value={investmentMonthly}
                  onChange={(e) => updateInvestmentField(setInvestmentMonthly)(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white/70 dark:bg-slate-955/60 border border-slate-300 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 transition-all duration-200"
                  placeholder="500"
                />
              </div>
              <div>
                <label htmlFor="invest-rate" className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-2 uppercase tracking-wide">
                  Expected Annual Return (%)
                </label>
                <input
                  id="invest-rate"
                  type="number"
                  step="0.01"
                  value={investmentRate}
                  onChange={(e) => updateInvestmentField(setInvestmentRate)(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white/70 dark:bg-slate-950/60 border border-slate-300 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 transition-all duration-200"
                  placeholder="7"
                />
              </div>
              <div>
                <label htmlFor="invest-period" className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-2 uppercase tracking-wide">
                  Investment Period (years)
                </label>
                <input
                  id="invest-period"
                  type="number"
                  value={investmentYears}
                  onChange={(e) => updateInvestmentField(setInvestmentYears)(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white/70 dark:bg-slate-950/60 border border-slate-300 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 transition-all duration-200"
                  placeholder="20"
                />
              </div>
              <button
                onClick={() => setInvestment(calculateInvestment(investmentInitial, investmentMonthly, investmentRate, investmentYears))}
                className="w-full px-4 py-3.5 bg-gradient-to-r from-purple-500 to-fuchsia-600 hover:from-purple-600 hover:to-fuchsia-700 text-white rounded-xl font-bold text-sm transition-all duration-200 shadow-md hover:shadow-purple-500/10 active:scale-98"
              >
                Calculate Investment
              </button>
            </div>
            <div className="bg-slate-50/50 dark:bg-slate-950/40 p-5 rounded-2xl border border-slate-200/40 dark:border-slate-850/50 flex flex-col justify-center min-h-[180px]">
              <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Future Value</h4>
              <div data-testid="investment-result" className="text-3xl font-extrabold text-purple-600 dark:text-purple-400 drop-shadow-[0_0_8px_rgba(147,51,234,0.15)]">
                {typeof investment === 'object' ? formatMoney(investment.balance) : investment ?? '$0.00'}
              </div>
              {typeof investment === 'object' && (
                <div className="mt-4 text-xs space-y-1.5 border-t border-slate-200/50 dark:border-slate-800/50 pt-3 text-slate-600 dark:text-slate-400">
                  <p className="flex justify-between"><span>Total Contributions:</span> <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{formatMoney(investment.contributions, true)}</span></p>
                  <p className="flex justify-between"><span>Investment Gains:</span> <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{formatMoney(investment.gains, true)}</span></p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
