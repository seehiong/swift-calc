import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { GraphingCalculator } from '../GraphingCalculator';

interface GraphData {
  labels: string[];
  datasets: { label: string; data: (number | null)[] }[];
}

// Capture the actual data passed to the renderer. The calculator and Math.js
// run normally, without requiring a browser canvas.
let chart: GraphData;
vi.mock('react-chartjs-2', () => ({
  Line: ({ data }: { data: GraphData }) => {
    chart = data;
    return null;
  },
}));

function plot(expression: string) {
  render(<GraphingCalculator calculate={vi.fn()} isDarkMode={false} />);
  // A step of 0.25 is exact in binary and in the two-decimal chart labels.
  fireEvent.change(screen.getByLabelText('X Min'), { target: { value: '-50' } });
  fireEvent.change(screen.getByLabelText('X Max'), { target: { value: '50' } });
  fireEvent.change(screen.getByDisplayValue('x^2'), { target: { value: expression } });
}

function add(expression: string) {
  fireEvent.change(screen.getByPlaceholderText(/Enter function/), { target: { value: expression } });
  fireEvent.click(screen.getByRole('button', { name: 'Add' }));
}

function samples(expression: string) {
  const dataset = chart.datasets.find(series => series.label === 'y = ' + expression);
  expect(dataset).toBeDefined();
  expect(chart.labels).toHaveLength(401);
  expect(dataset!.data).toHaveLength(chart.labels.length);
  return dataset!.data;
}

function checkValues(expression: string, expected: (x: number) => number) {
  const values = samples(expression);
  expect(values.filter(Number.isFinite)).toHaveLength(401);
  values.forEach((value, i) => {
    const x = i / 4 - 50;
    expect(Number(chart.labels[i])).toBe(x);
    const target = expected(x);
    // Relative error also checks exp(x) near zero, where a fixed absolute
    // tolerance would incorrectly accept a series of zeros.
    expect(Math.abs(value! - target), `${expression} at x=${x}`).toBeLessThanOrEqual(1e-12 * Math.abs(target));
  });
}

describe('BUG-31 graph variable evaluation', () => {
  it('plots exp(x) across the default window after adding it to the graph', () => {
    render(<GraphingCalculator calculate={vi.fn()} isDarkMode={false} />);
    add('exp(x)');
    const values = chart.datasets[1].data;
    expect(values.length).toBeGreaterThan(0);
    expect(values.filter(Number.isFinite)).toHaveLength(chart.labels.length);
    values.forEach((value, i) => {
      const expected = Math.exp(Number(chart.labels[i]));
      expect(Math.abs(value! - expected)).toBeLessThanOrEqual(1e-12 * expected);
    });
  });

  it('matches exp(x) and e^x at every sampled coordinate', () => {
    plot('e^x');
    add('exp(x)');
    checkValues('e^x', Math.exp);
    const powers = samples('e^x');
    checkValues('exp(x)', x => powers[(x + 50) * 4]!);
  });

  it('plots max(x, 0) exactly on both sides of zero and at zero', () => {
    plot('max(x, 0)');
    const values = samples('max(x, 0)');
    expect(values.filter(Number.isFinite)).toHaveLength(401);
    expect(values).toEqual(chart.labels.map(label => Math.max(Number(label), 0)));
  });

  it.each([
    ['exp(-x^2)', (x: number) => Math.exp(-(x ** 2))],
    ['max(exp(x), x^2)', (x: number) => Math.max(Math.exp(x), x ** 2)],
    ['max(x, -x)', (x: number) => Math.abs(x)],
    ['max(x(x + 1), 0)', (x: number) => Math.max(x * (x + 1), 0)],
    ['expm1(x)', Math.expm1],
    ['exp(1)', () => Math.E],
  ] as const)('preserves the function names in %s', (expression, expected) => {
    plot(expression);
    checkValues(expression, expected);
  });

  it.each([
    ['x^2 - 3*x + 2', (x: number) => x ** 2 - 3 * x + 2],
    ['2x + 1', (x: number) => 2 * x + 1],
    ['x2+1', (x: number) => x * 2 + 1],
    ['2x3', (x: number) => 2 * x * 3],
    ['x0.5', (x: number) => x * 0.5],
    ['max(x2, exp(x))', (x: number) => Math.max(2 * x, Math.exp(x))],
    ['xx', (x: number) => x * x],
    ['xsin(x)', (x: number) => x * Math.sin(x)],
    ['x(x + 1)', (x: number) => x * (x + 1)],
    ['x(x + 1)^2', (x: number) => x * (x + 1) ** 2],
    ['sin(x)', Math.sin],
    ['cos(2*x)', (x: number) => Math.cos(2 * x)],
    ['7', () => 7],
    ['pi', () => Math.PI],
  ] as const)('keeps the existing coordinates for %s', (expression, expected) => {
    plot(expression);
    checkValues(expression, expected);
  });

  it('preserves gaps for invalid points without losing the other coordinates', () => {
    plot('sqrt(x)');
    expect(samples('sqrt(x)')).toEqual(chart.labels.map(label => {
      const x = Number(label);
      return x < 0 ? null : Math.sqrt(x);
    }));
  });

  it('isolates an incomplete expression and updates its dataset after editing', () => {
    plot('x^2');
    add('exp(');
    expect(samples('exp(')).toEqual(Array(401).fill(null));
    checkValues('x^2', x => x ** 2);
    fireEvent.change(screen.getByDisplayValue('exp('), { target: { value: 'exp(x)' } });
    checkValues('exp(x)', Math.exp);
    checkValues('x^2', x => x ** 2);
  });
});
