// src/components/calculators/__tests__/ConversionCalculator.test.tsx

import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { FinancialCalculator } from '../FinancialCalculator';

describe('FinancialCalculator', () => {
  const mockCalculate = vi.fn((expr) => expr);

  it('calculates mortgage loan payments correctly', () => {
    render(<FinancialCalculator calculate={mockCalculate} />);
    
    // Check initial state
    expect(screen.getByText(/Loan Payment Calculator/i)).toBeInTheDocument();
    
    // Input parameters using label associations
    const principalInput = screen.getByLabelText('Loan Amount ($)');
    const rateInput = screen.getByLabelText('Annual Interest Rate (%)');
    const termInput = screen.getByLabelText('Loan Term (years)');
    const calcButton = screen.getByRole('button', { name: /Calculate Payment/i });
    
    fireEvent.change(principalInput, { target: { value: '250000' } });
    fireEvent.change(rateInput, { target: { value: '3.5' } });
    fireEvent.change(termInput, { target: { value: '30' } });
    
    fireEvent.click(calcButton);
    
    // Expected loan payment should be $1,122.61
    expect(screen.getByTestId('loan-payment-result')).toHaveTextContent('$1,122.61');
    // The total uses all digits of the payment (1122.6117195…), before display rounding.
    expect(screen.getByText('$404,140.22')).toBeInTheDocument();
    expect(screen.getByText('$154,140.22')).toBeInTheDocument();
  });

  it('calculates compound interest correctly', () => {
    render(<FinancialCalculator calculate={mockCalculate} />);
    
    // Switch to Compound Interest tab
    const compoundTab = screen.getByRole('button', { name: /Compound Interest/i });
    fireEvent.click(compoundTab);
    
    // Input parameters
    const principalInput = screen.getByLabelText('Principal Amount ($)');
    const rateInput = screen.getByLabelText('Annual Interest Rate (%)');
    const timeInput = screen.getByLabelText('Time (years)');
    const calcButton = screen.getByRole('button', { name: 'Calculate' });
    
    fireEvent.change(principalInput, { target: { value: '10000' } });
    fireEvent.change(rateInput, { target: { value: '5' } });
    fireEvent.change(timeInput, { target: { value: '10' } });
    
    fireEvent.click(calcButton);
    
    // Expected compound interest should be $16,470.09
    expect(screen.getByTestId('compound-interest-result')).toHaveTextContent('$16,470.09');
    expect(screen.getByText(/\$6,470/)).toBeInTheDocument();
  });

  it('calculates investment growth correctly', () => {
    render(<FinancialCalculator calculate={mockCalculate} />);
    
    // Switch to Investment tab
    const investmentTab = screen.getByRole('button', { name: /Investment/i });
    fireEvent.click(investmentTab);
    
    // Input parameters
    const initialInput = screen.getByLabelText('Initial Investment ($)');
    const monthlyInput = screen.getByLabelText('Monthly Contribution ($)');
    const returnInput = screen.getByLabelText('Expected Annual Return (%)');
    const yearsInput = screen.getByLabelText('Investment Period (years)');
    const calcButton = screen.getByRole('button', { name: /Calculate Investment/i });
    
    fireEvent.change(initialInput, { target: { value: '5000' } });
    fireEvent.change(monthlyInput, { target: { value: '500' } });
    fireEvent.change(returnInput, { target: { value: '7' } });
    fireEvent.change(yearsInput, { target: { value: '20' } });
    
    fireEvent.click(calcButton);
    
    // Expected investment sum should be $280,657.02 (contributions made at the end of period)
    expect(screen.getByTestId('investment-result')).toHaveTextContent('$280,657.02');
  });

  const fillLoan = (amount: string, rate: string, years: string) => {
    fireEvent.change(screen.getByLabelText('Loan Amount ($)'), { target: { value: amount } });
    fireEvent.change(screen.getByLabelText('Annual Interest Rate (%)'), { target: { value: rate } });
    fireEvent.change(screen.getByLabelText('Loan Term (years)'), { target: { value: years } });
    fireEvent.click(screen.getByRole('button', { name: /Calculate Payment/i }));
  };

  // Independently verified against published amortization tables.
  it.each([
    ['200000', '6', '30', '$1,199.10'],
    ['100000', '5', '15', '$790.79'],
    ['300000', '4.5', '30', '$1,520.06'],
  ])('matches the reference payment for %s at %s%% over %s years', (amount, rate, years, expected) => {
    render(<FinancialCalculator calculate={mockCalculate} />);
    fillLoan(amount, rate, years);
    expect(screen.getByTestId('loan-payment-result')).toHaveTextContent(expected);
  });

  // Regression: the guard was `if (P && r && n)`, so a 0% rate was falsy and
  // the calculation silently did nothing.
  it('handles an interest-free loan by dividing the principal evenly', () => {
    render(<FinancialCalculator calculate={mockCalculate} />);
    fillLoan('120000', '0', '30');
    expect(screen.getByTestId('loan-payment-result')).toHaveTextContent('$333.33');
  });

  it('rejects a negative loan amount instead of showing a negative payment', () => {
    render(<FinancialCalculator calculate={mockCalculate} />);
    fillLoan('-5000', '5', '30');
    expect(screen.getByTestId('loan-payment-result')).toHaveTextContent('$0.00');
  });

  it('shows no payment until every loan input is provided', () => {
    render(<FinancialCalculator calculate={mockCalculate} />);
    fireEvent.click(screen.getByRole('button', { name: /Calculate Payment/i }));
    expect(screen.getByTestId('loan-payment-result')).toHaveTextContent('$0.00');
  });

  // Regression: the result stayed on screen after an input changed, so the
  // derived totals combined the new principal with the old payment.
  it('clears a stale payment when an input changes', () => {
    render(<FinancialCalculator calculate={mockCalculate} />);
    fillLoan('250000', '3.5', '30');
    expect(screen.getByTestId('loan-payment-result')).toHaveTextContent('$1,122.61');

    fireEvent.change(screen.getByLabelText('Loan Amount ($)'), { target: { value: '999999' } });

    expect(screen.getByTestId('loan-payment-result')).toHaveTextContent('$0.00');
  });

  it('returns the principal unchanged for compound interest at 0%', () => {
    render(<FinancialCalculator calculate={mockCalculate} />);
    fireEvent.click(screen.getByRole('button', { name: /Compound Interest/i }));
    fireEvent.change(screen.getByLabelText('Principal Amount ($)'), { target: { value: '10000' } });
    fireEvent.change(screen.getByLabelText('Annual Interest Rate (%)'), { target: { value: '0' } });
    fireEvent.change(screen.getByLabelText('Time (years)'), { target: { value: '10' } });
    fireEvent.click(screen.getByRole('button', { name: 'Calculate' }));

    expect(screen.getByTestId('compound-interest-result')).toHaveTextContent('$10,000.00');
  });

  it('accumulates contributions without growth for a 0% investment return', () => {
    render(<FinancialCalculator calculate={mockCalculate} />);
    fireEvent.click(screen.getByRole('button', { name: /Investment/i }));
    fireEvent.change(screen.getByLabelText('Initial Investment ($)'), { target: { value: '1000' } });
    fireEvent.change(screen.getByLabelText('Monthly Contribution ($)'), { target: { value: '100' } });
    fireEvent.change(screen.getByLabelText('Expected Annual Return (%)'), { target: { value: '0' } });
    fireEvent.change(screen.getByLabelText('Investment Period (years)'), { target: { value: '10' } });
    fireEvent.click(screen.getByRole('button', { name: /Calculate Investment/i }));

    // 1000 initial + 100 x 120 months, with no growth.
    expect(screen.getByTestId('investment-result')).toHaveTextContent('$13,000.00');
  });
});
