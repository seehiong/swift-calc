import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { FinancialCalculator } from '../FinancialCalculator';

const forms = {
  loan: {
    tab: 'Loan/Mortgage', button: 'Calculate Payment', result: 'loan-payment-result',
    fields: ['Loan Amount ($)', 'Annual Interest Rate (%)', 'Loan Term (years)'],
    details: ['Total Interest:', 'Total Paid:'],
  },
  compound: {
    tab: 'Compound Interest', button: 'Calculate', result: 'compound-interest-result',
    fields: ['Principal Amount ($)', 'Annual Interest Rate (%)', 'Time (years)', 'Compounding Frequency'],
    details: ['Interest Earned:'],
  },
  investment: {
    tab: 'Investment', button: 'Calculate Investment', result: 'investment-result',
    fields: ['Initial Investment ($)', 'Monthly Contribution ($)', 'Expected Annual Return (%)', 'Investment Period (years)'],
    details: ['Total Contributions:', 'Investment Gains:'],
  },
};

function openForm(name: keyof typeof forms) {
  const form = forms[name];
  render(<FinancialCalculator calculate={vi.fn()} />);
  fireEvent.click(screen.getByText(form.tab));
  const result = () => screen.getByTestId(form.result).textContent;
  const enter = (...values: string[]) => values.forEach((value, i) => {
    fireEvent.change(screen.getByLabelText(form.fields[i]), { target: { value } });
  });
  const submit = () => fireEvent.click(screen.getByText(form.button));
  const calculate = (...values: string[]) => {
    enter(...values);
    submit();
    return result();
  };
  const details = () => form.details.map(label => screen.queryByText(label)?.nextElementSibling?.textContent);
  return { calculate, details, enter, submit, result };
}

describe('BUG-24 full-precision loan totals', () => {
  it.each([
    ['1000', '1', '$83.33', '$1,000'],
    ['2000', '1', '$166.67', '$2,000'],
    ['120000', '30', '$333.33', '$120,000'],
    ['1000.01', '0.5', '$166.67', '$1,000.01'],
    ['0.01', '1', '$0.00', '$0.01'],
    ['1200', '1', '$100.00', '$1,200'],
  ])('charges exactly zero on $%s over %s years', (principal, years, payment, paid) => {
    const loan = openForm('loan');
    expect(loan.calculate(principal, '0', years)).toBe(payment);
    expect(loan.details()).toEqual(['$0', paid]);
  });

  // Reference totals use the amortization formula with rational rates and
  // integer periods. Only the final payment, interest and total are rounded.
  it.each([
    ['250000', '3.5', '30', '$1,122.61', '$154,140.22', '$404,140.22'],
    ['200000', '6', '30', '$1,199.10', '$231,676.38', '$431,676.38'],
    ['100000', '5', '15', '$790.79', '$42,342.85', '$142,342.85'],
  ])('uses the unrounded payment for $%s at %s%%', (principal, rate, years, payment, interest, paid) => {
    const loan = openForm('loan');
    expect(loan.calculate(principal, rate, years)).toBe(payment);
    expect(loan.details()).toEqual([interest, paid]);
  });
});

describe('BUG-25 decimal monetary rounding', () => {
  // At half a semiannual period the growth factors are exactly
  // 1.01, 1.02, 1.05 and 1.025. The last row is just below a tie.
  it.each([
    ['40.50', '4.02', '$40.91', '$0.41'],
    ['5.25', '8.08', '$5.36', '$0.11'],
    ['2.10', '20.50', '$2.21', '$0.11'],
    ['1000.20', '10.125', '$1,025.21', '$25.01'],
    ['40.499999999999999999', '4.02', '$40.90', '$0.4'],
  ])('R2 rounds fractional growth on $%s at %s%%', (amount, rate, total, interest) => {
    const compound = openForm('compound');
    expect(compound.calculate(amount, rate, '0.25', '2')).toBe(total);
    expect(compound.details()).toEqual([interest]);
  });

  it('displays the same $1.005 from three equivalent annual calculations', () => {
    const { calculate } = openForm('compound');
    expect([
      calculate('1', '0.5', '1', '1'),
      calculate('0.75', '34', '1', '1'),
      calculate('0.67', '50', '1', '1'),
    ]).toEqual(['$1.01', '$1.01', '$1.01']);
  });

  it.each([
    ['1.004999999999999999', '$1.00'],
    ['1.005', '$1.01'],
    ['1.005000000000000001', '$1.01'],
    ['2.675', '$2.68'],
    ['1000000000000000.005', '$1,000,000,000,000,000.01'],
  ])('rounds %s once and keeps zero earned interest', (principal, expected) => {
    const compound = openForm('compound');
    expect(compound.calculate(principal, '0', '1', '1')).toBe(expected);
    expect(compound.details()).toEqual(['$0']);
  });

  it('rounds interest independently from the displayed compound balance', () => {
    const compound = openForm('compound');
    expect(compound.calculate('1.004', '0.2', '1', '1')).toBe('$1.01');
    expect(compound.details()).toEqual(['$0']);
  });

  it('rounds half-cent loan payments without rounding the total', () => {
    const loan = openForm('loan');
    expect(loan.calculate('12.06', '0', '1')).toBe('$1.01');
    expect(loan.details()).toEqual(['$0', '$12.06']);
  });

  it('rounds accumulated contributions only for display', () => {
    const investment = openForm('investment');
    expect(investment.calculate('', '0.335', '0', '0.25')).toBe('$1.01');
    expect(investment.details()).toEqual(['$1.01', '$0']);
  });

  // At 10% a month grows by a factor of exactly 121/120.
  it('keeps an exact half cent with a repeating monthly rate', () => {
    const compound = openForm('compound');
    expect(compound.calculate('8640', '10', '0.25', '12')).toBe('$8,857.81');
    expect(compound.details()).toEqual(['$217.81']);
  });

  it('keeps a half cent on a three-month ordinary annuity', () => {
    const investment = openForm('investment');
    expect(investment.calculate('', '72', '10', '0.25')).toBe('$217.81');
    expect(investment.details()).toEqual(['$216', '$1.81']);
  });

  it('rounds each half-cent mortgage figure from its own unrounded value', () => {
    const loan = openForm('loan');
    expect(loan.calculate('26136.60', '10', '0.25')).toBe('$8,857.81');
    expect(loan.details()).toEqual(['$436.82', '$26,573.42']);
  });

  it.each([
    ['1', '$16,288.95'], ['2', '$16,386.16'], ['4', '$16,436.19'],
    ['12', '$16,470.09'], ['365', '$16,486.65'],
  ])('preserves %s compounding periods per year', (frequency, expected) => {
    const compound = openForm('compound');
    expect(compound.calculate('10000', '5', '10', frequency)).toBe(expected);
  });

  it.each([
    ['100', '21', '$110.00'],
    ['0.05', '261', '$0.10'], // 0.05 × √3.61 = 0.095
  ])('preserves half-year compounding for $%s at %s percent', (principal, rate, expected) => {
    const compound = openForm('compound');
    expect(compound.calculate(principal, rate, '0.5', '1')).toBe(expected);
  });
});

describe('BUG-26 small positive rates', () => {
  it.each(['1e-10', '1e-14', '1e-100', '5e-324'])('keeps loan payments stable at %s percent', rate => {
    const loan = openForm('loan');
    expect(loan.calculate('120000', rate, '30')).toBe('$333.33');
    expect(loan.details()).toEqual(['$0', '$120,000']);
  });

  it.each(['1e-10', '1e-14', '1e-100', '5e-324'])('keeps all monthly contributions at %s percent', rate => {
    const investment = openForm('investment');
    expect(investment.calculate('1000', '100', rate, '10')).toBe('$13,000.00');
    expect(investment.details()).toEqual(['$13,000', '$0']);
  });

  it('retains measurable interest even when 1 + monthlyRate equals 1 in binary arithmetic', () => {
    const loan = openForm('loan');
    expect(loan.calculate('1e15', '1e-14', '1')).toBe('$83,333,333,333,333.34');
    expect(loan.details()).toEqual(['$0.05', '$1,000,000,000,000,000.05']);
  });

  it('retains measurable annuity growth at a tiny rate', () => {
    const investment = openForm('investment');
    expect(investment.calculate('0', '1e14', '1e-14', '1')).toBe('$1,200,000,000,000,000.06');
    expect(investment.details()).toEqual(['$1,200,000,000,000,000', '$0.06']);
  });

  it('retains tiny monthly compound growth on a large balance', () => {
    const compound = openForm('compound');
    expect(compound.calculate('1e15', '1e-14', '1', '12')).toBe('$1,000,000,000,000,000.10');
    expect(compound.details()).toEqual(['$0.1']);
  });

  it('retains finite growth over many periods at a correspondingly tiny rate', () => {
    const compound = openForm('compound');
    expect(compound.calculate('100', '1e-100', '1e100', '1')).toBe('$101.01');
    expect(compound.details()).toEqual(['$1.01']);
  });

  it('handles a tiny rate and a fractional term even when the growth difference vanishes', () => {
    const loan = openForm('loan');
    expect(loan.calculate('1e-319', '1e-320', '1e-320')).toBe('$0.83');
    expect(loan.details()).toEqual(['$0', '$0']);
  });

  it('keeps contributions at the end of each month', () => {
    const investment = openForm('investment');
    expect(investment.calculate('', '100', '12', '0.25')).toBe('$303.01');
    expect(investment.details()).toEqual(['$300', '$3.01']);
  });

  it('preserves ordinary investment growth and contribution totals', () => {
    const investment = openForm('investment');
    expect(investment.calculate('5000', '500', '7', '20')).toBe('$280,657.02');
    expect(investment.details()).toEqual(['$125,000', '$155,657.02']);
  });
});

describe('BUG-27 financial range and invalidation', () => {
  it('can calculate a finite loan even when the positive growth power overflows', () => {
    const loan = openForm('loan');
    expect(loan.calculate('1000', '100000', '30')).toBe('$83,333.33');
    expect(loan.details()).toEqual(['$29,999,000', '$30,000,000']);
  });

  const valid = {
    loan: ['1200', '0', '1'],
    compound: ['100', '0', '1', '12'],
    investment: ['100', '', '0', '1'],
  };

  it.each([
    ['loan', ['1e308', '1200', '1']],
    ['loan', ['1e308', '1e308', '1']],
    ['loan', ['1000', '5', '1e308']],
    ['compound', ['100', '100', '10000', '12']],
    ['compound', ['1e308', '100', '1', '1']],
    ['compound', ['100', '1e308', '30', '365']],
    ['investment', ['100', '100', '100', '10000']],
    ['investment', ['0', '1e308', '0', '1']],
    ['investment', ['0', '1', '1e308', '30']],
  ] as const)('clears stale %s amounts on overflow with %j and recovers', (name, invalid) => {
    const form = openForm(name);
    expect(form.calculate(...valid[name])).toBe('$100.00');
    form.enter(...invalid);
    expect(form.result()).toBe('$0.00');
    expect(form.details().every(value => value === undefined)).toBe(true);
    form.submit();
    expect(form.result()).toBe('Out of range');
    expect(form.details().every(value => value === undefined)).toBe(true);
    expect(form.calculate(...valid[name])).toBe('$100.00');
  });

  it.each([
    ['loan', ['100', '-1', '1']],
    ['compound', ['100', '5', '', '12']],
    ['investment', ['', '', '5', '10']],
  ] as const)('clears the previous %s breakdown for invalid input', (name, invalid) => {
    const form = openForm(name);
    expect(form.calculate(...valid[name])).toBe('$100.00');
    expect(form.calculate(...invalid)).toBe('$0.00');
    expect(form.details().every(value => value === undefined)).toBe(true);
  });
});
