import type { BigNumber } from 'mathjs';
import { bignumber, parseOperand, stripGroupSeparators } from './numbers';

// Validate the complete input, but construct decimals from the original text
// so amounts on opposite sides of a half-cent stay distinct.
function decimal(text: string) {
  const value = parseOperand(text);
  if (value === undefined) return;
  const amount = bignumber(stripGroupSeparators(text));
  if (value === 0 && !amount.isZero()) return; // Outside the numeric input range.
  return amount;
}

const outOfRange = 'Out of range';
const monthlyScale = bignumber(100 * 12);

// Check every displayed amount before publishing any part of the result.
// Conversion to Number is only a range check, never a calculation step.
function checked<T extends Record<string, BigNumber>>(amounts: T): T | typeof outOfRange {
  return Object.values(amounts).every(value => Number.isFinite(value.toNumber()))
    ? amounts : outOfRange;
}

// Represent (1 + annualRate / scale)^periods as end / start. Keeping the
// powers separate avoids rounding a repeating rate (e.g. 10% / 12) before
// multiplication. The difference is shared by loans and ordinary annuities.
function growth(annualRate: BigNumber, scale: BigNumber, periods: BigNumber) {
  let top = scale.plus(annualRate);
  let bottom = scale;
  if (!periods.isInteger()) {
    // Cancel common factors before taking roots. For example, sqrt(204.02/200)
    // is exactly 101/100, while dividing two rounded irrational roots can
    // move an exact half cent below the rounding boundary.
    let a = scale;
    let b = annualRate;
    while (!b.isZero()) [a, b] = [b, a.mod(b)];
    top = top.div(a);
    bottom = bottom.div(a);
  }
  const numerator = top.pow(periods);
  if (numerator.isFinite()) {
    const denominator = bottom.pow(periods);
    const increase = numerator.minus(denominator);
    if (increase.gt(0)) return { start: denominator, end: numerator, increase };
  }

  // If the powers overflow or become indistinguishable for a tiny fraction
  // of a period, normalize the end to 1 and calculate the discount instead.
  const exponent = annualRate.div(scale).plus(1).ln().times(periods);
  const end = bignumber(1);
  const start = exponent.negated().exp();
  // 1 - exp(-x) = 2 exp(-x/2) sinh(x/2) avoids cancellation near zero.
  // Use direct subtraction for x >= 1, where sinh could overflow.
  const half = exponent.div(2);
  const increase = exponent.lt(1)
    ? half.sinh().times(half.negated().exp()).times(2)
    : end.minus(start);
  return { start, end, increase };
}

export function calculateLoan(amount: string, rate: string, years: string) {
  const principal = decimal(amount);
  const annualRate = decimal(rate);
  const months = decimal(years)?.times(12);
  if (!principal?.gt(0) || !annualRate?.gte(0) || !months?.gt(0)) return;

  if (annualRate.isZero()) {
    return checked({ payment: principal.div(months), paid: principal, interest: bignumber(0) });
  }

  const { end, increase } = growth(annualRate, monthlyScale, months);
  const payment = principal.times(annualRate).times(end).div(monthlyScale.times(increase));
  const paid = payment.times(months);
  return checked({ payment, paid, interest: paid.minus(principal) });
}

export function calculateCompound(amount: string, rate: string, years: string, frequency: string) {
  const principal = decimal(amount);
  const annualRate = decimal(rate);
  const time = decimal(years);
  const periods = decimal(frequency);
  if (!principal?.gt(0) || !annualRate?.gte(0) || !time?.gt(0) || !periods?.gt(0)) return;

  if (annualRate.isZero()) return checked({ balance: principal, interest: bignumber(0) });
  const { start, end } = growth(annualRate, periods.times(100), periods.times(time));
  const balance = principal.times(end).div(start);
  return checked({ balance, interest: balance.minus(principal) });
}

export function calculateInvestment(initial: string, monthly: string, rate: string, years: string) {
  const principal = decimal(initial || '0');
  const contribution = decimal(monthly || '0');
  const annualRate = decimal(rate);
  const months = decimal(years)?.times(12);
  if (!principal || !contribution || (!principal.gt(0) && !contribution.gt(0))
    || !annualRate?.gte(0) || !months?.gt(0)) return;

  const contributions = principal.plus(contribution.times(months));
  if (annualRate.isZero()) {
    return checked({ balance: contributions, contributions, gains: bignumber(0) });
  }

  // Ordinary annuity with deposits at the end of each month. Combine
  // both terms over a common denominator before dividing.
  const { start, end, increase } = growth(annualRate, monthlyScale, months);
  const lumpSum = principal.times(end).times(annualRate);
  const deposits = contribution.times(increase).times(monthlyScale);
  const balance = lumpSum.plus(deposits).div(start.times(annualRate));
  return checked({ balance, contributions, gains: balance.minus(contributions) });
}

// Decimal ROUND_HALF_UP rounds exact ties away from zero. Group the rounded
// digits as text so large amounts keep their cents and never show "-0".
export function formatMoney(value: BigNumber, compact = false) {
  const ROUND_HALF_UP = 4;
  const rounded = value.toFixed(2, ROUND_HALF_UP);
  const [whole, fraction] = (rounded === '-0.00' ? '0.00' : rounded).split('.');
  const cents = compact ? fraction.replace(/0+$/, '') : fraction;
  return '$' + whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (cents ? '.' + cents : '');
}
