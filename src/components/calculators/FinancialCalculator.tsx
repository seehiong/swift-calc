// src/components/calculators/FinancialCalculator.tsx

import React, { useState } from 'react';
import { DollarSign, TrendingUp, PiggyBank } from 'lucide-react';

interface FinancialCalculatorProps {
  calculate: (expression: string) => string;
}

export const FinancialCalculator: React.FC<FinancialCalculatorProps> = () => {
  const [activeTab, setActiveTab] = useState<'loan' | 'compound' | 'investment'>('loan');
  
  // Loan Calculator State
  const [loanPrincipal, setLoanPrincipal] = useState('');
  const [loanRate, setLoanRate] = useState('');
  const [loanTerm, setLoanTerm] = useState('');
  const [loanPayment, setLoanPayment] = useState('');

  // Compound Interest State
  const [compoundPrincipal, setCompoundPrincipal] = useState('');
  const [compoundRate, setCompoundRate] = useState('');
  const [compoundTime, setCompoundTime] = useState('');
  const [compoundFrequency, setCompoundFrequency] = useState('12');
  const [compoundResult, setCompoundResult] = useState('');

  // Investment State
  const [investmentInitial, setInvestmentInitial] = useState('');
  const [investmentMonthly, setInvestmentMonthly] = useState('');
  const [investmentRate, setInvestmentRate] = useState('');
  const [investmentYears, setInvestmentYears] = useState('');
  const [investmentResult, setInvestmentResult] = useState('');

  /**
   * Editing an input invalidates the figure on screen. Without clearing it the
   * result stays visible against inputs it was not computed from, and the
   * derived totals mix the new principal with the old payment.
   */
  const updateLoanField = (setter: (value: string) => void) => (value: string) => {
    setter(value);
    setLoanPayment('');
  };

  const updateCompoundField = (setter: (value: string) => void) => (value: string) => {
    setter(value);
    setCompoundResult('');
  };

  const updateInvestmentField = (setter: (value: string) => void) => (value: string) => {
    setter(value);
    setInvestmentResult('');
  };

  const calculateLoanPayment = () => {
    const P = parseFloat(loanPrincipal);
    const r = parseFloat(loanRate) / 100 / 12;
    const n = parseFloat(loanTerm) * 12;

    // Guard on validity rather than truthiness: a 0% rate is a real loan, but
    // a falsy check would reject it and silently leave the previous result.
    if (!(P > 0) || !(n > 0) || !Number.isFinite(r) || r < 0) {
      setLoanPayment('');
      return;
    }

    // At 0% the amortization formula is 0/0; the payment is simply P split
    // evenly across the term.
    const payment = r === 0 ? P / n : (P * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);
    setLoanPayment(payment.toFixed(2));
  };

  const calculateCompoundInterest = () => {
    const P = parseFloat(compoundPrincipal);
    const r = parseFloat(compoundRate) / 100;
    const n = parseFloat(compoundFrequency);
    const t = parseFloat(compoundTime);

    if (!(P > 0) || !(n > 0) || !(t > 0) || !Number.isFinite(r) || r < 0) {
      setCompoundResult('');
      return;
    }

    // A 0% rate needs no special case here: (1 + 0)^nt is 1, so A = P.
    const amount = P * Math.pow(1 + r / n, n * t);
    setCompoundResult(amount.toFixed(2));
  };

  const calculateInvestment = () => {
    const P = parseFloat(investmentInitial) || 0;
    const PMT = parseFloat(investmentMonthly) || 0;
    const r = parseFloat(investmentRate) / 100 / 12;
    const n = parseFloat(investmentYears) * 12;

    if ((!(P > 0) && !(PMT > 0)) || !(n > 0) || !Number.isFinite(r) || r < 0) {
      setInvestmentResult('');
      return;
    }

    // Future value of the initial lump sum.
    const FV1 = P * Math.pow(1 + r, n);

    // Future value of the monthly contributions (ordinary annuity). At 0% the
    // annuity factor is 0/0, and the contributions simply accumulate.
    const FV2 = r === 0 ? PMT * n : PMT * ((Math.pow(1 + r, n) - 1) / r);

    setInvestmentResult((FV1 + FV2).toFixed(2));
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
                onClick={calculateLoanPayment}
                className="w-full px-4 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-xl font-bold text-sm transition-all duration-200 shadow-md hover:shadow-emerald-500/10 active:scale-98"
              >
                Calculate Payment
              </button>
            </div>
            <div className="bg-slate-50/50 dark:bg-slate-950/40 p-5 rounded-2xl border border-slate-200/40 dark:border-slate-850/50 flex flex-col justify-center min-h-[180px]">
              <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Monthly Payment</h4>
              <div data-testid="loan-payment-result" className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 drop-shadow-[0_0_8px_rgba(16,185,129,0.15)]">
                ${loanPayment ? parseFloat(loanPayment).toLocaleString('en-US', {minimumFractionDigits: 2}) : '0.00'}
              </div>
              {loanPayment && (
                <div className="mt-4 text-xs space-y-1.5 border-t border-slate-200/50 dark:border-slate-800/50 pt-3 text-slate-600 dark:text-slate-400">
                  <p className="flex justify-between"><span>Total Interest:</span> <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">${((parseFloat(loanPayment) * parseFloat(loanTerm) * 12) - parseFloat(loanPrincipal)).toLocaleString('en-US', {maximumFractionDigits: 2})}</span></p>
                  <p className="flex justify-between"><span>Total Paid:</span> <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">${(parseFloat(loanPayment) * parseFloat(loanTerm) * 12).toLocaleString('en-US', {maximumFractionDigits: 2})}</span></p>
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
                onClick={calculateCompoundInterest}
                className="w-full px-4 py-3.5 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white rounded-xl font-bold text-sm transition-all duration-200 shadow-md hover:shadow-blue-500/10 active:scale-98"
              >
                Calculate
              </button>
            </div>
            <div className="bg-slate-50/50 dark:bg-slate-950/40 p-5 rounded-2xl border border-slate-200/40 dark:border-slate-850/50 flex flex-col justify-center min-h-[180px]">
              <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Final Amount</h4>
              <div data-testid="compound-interest-result" className="text-3xl font-extrabold text-blue-600 dark:text-blue-400 drop-shadow-[0_0_8px_rgba(59,130,246,0.15)]">
                ${compoundResult ? parseFloat(compoundResult).toLocaleString('en-US', {minimumFractionDigits: 2}) : '0.00'}
              </div>
              {compoundResult && compoundPrincipal && (
                <div className="mt-4 text-xs space-y-1.5 border-t border-slate-200/50 dark:border-slate-800/50 pt-3 text-slate-600 dark:text-slate-400">
                  <p className="flex justify-between"><span>Interest Earned:</span> <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">${(parseFloat(compoundResult) - parseFloat(compoundPrincipal)).toLocaleString('en-US', {maximumFractionDigits: 2})}</span></p>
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
                onClick={calculateInvestment}
                className="w-full px-4 py-3.5 bg-gradient-to-r from-purple-500 to-fuchsia-600 hover:from-purple-600 hover:to-fuchsia-700 text-white rounded-xl font-bold text-sm transition-all duration-200 shadow-md hover:shadow-purple-500/10 active:scale-98"
              >
                Calculate Investment
              </button>
            </div>
            <div className="bg-slate-50/50 dark:bg-slate-950/40 p-5 rounded-2xl border border-slate-200/40 dark:border-slate-850/50 flex flex-col justify-center min-h-[180px]">
              <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Future Value</h4>
              <div data-testid="investment-result" className="text-3xl font-extrabold text-purple-600 dark:text-purple-400 drop-shadow-[0_0_8px_rgba(147,51,234,0.15)]">
                ${investmentResult ? parseFloat(investmentResult).toLocaleString('en-US', {minimumFractionDigits: 2}) : '0.00'}
              </div>
              {investmentResult && (
                <div className="mt-4 text-xs space-y-1.5 border-t border-slate-200/50 dark:border-slate-800/50 pt-3 text-slate-600 dark:text-slate-400">
                  <p className="flex justify-between"><span>Total Contributions:</span> <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">${((parseFloat(investmentInitial) || 0) + (parseFloat(investmentMonthly) || 0) * parseFloat(investmentYears) * 12).toLocaleString('en-US', {maximumFractionDigits: 2})}</span></p>
                  <p className="flex justify-between"><span>Investment Gains:</span> <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">${(parseFloat(investmentResult) - ((parseFloat(investmentInitial) || 0) + (parseFloat(investmentMonthly) || 0) * parseFloat(investmentYears) * 12)).toLocaleString('en-US', {maximumFractionDigits: 2})}</span></p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};