// src/components/calculators/__tests__/GraphingCalculator.test.tsx

import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { GraphingCalculator } from '../GraphingCalculator';

// Mock react-chartjs-2 Line component to avoid canvas-rendering issues in jsdom
vi.mock('react-chartjs-2', () => ({
  Line: () => <div data-testid="mock-line-chart">Mock Line Chart</div>,
}));

describe('GraphingCalculator', () => {
  const mockCalculate = vi.fn((expr) => expr);

  it('renders initial state with default function x^2', () => {
    render(<GraphingCalculator calculate={mockCalculate} isDarkMode={false} />);
    
    expect(screen.getByPlaceholderText(/Enter function/)).toBeInTheDocument();
    expect(screen.getByDisplayValue('x^2')).toBeInTheDocument();
    expect(screen.getByTestId('mock-line-chart')).toBeInTheDocument();
  });

  it('adds a new function correctly', () => {
    render(<GraphingCalculator calculate={mockCalculate} isDarkMode={false} />);
    
    const input = screen.getByPlaceholderText(/Enter function/);
    const addButton = screen.getByRole('button', { name: /Add/i });
    
    fireEvent.change(input, { target: { value: '2*x + 5' } });
    fireEvent.click(addButton);
    
    expect(screen.getByDisplayValue('2*x + 5')).toBeInTheDocument();
  });

  it('removes a function from the list', () => {
    render(<GraphingCalculator calculate={mockCalculate} isDarkMode={false} />);
    
    // Default function is x^2. Let's delete it.
    const deleteButton = screen.getByTitle('Delete function');
    fireEvent.click(deleteButton);
    
    expect(screen.queryByDisplayValue('x^2')).not.toBeInTheDocument();
  });

  it('supports editing window dimensions and resetting them', () => {
    render(<GraphingCalculator calculate={mockCalculate} isDarkMode={false} />);
    
    const xMinInput = screen.getByLabelText('X Min');
    const xMaxInput = screen.getByLabelText('X Max');
    
    // Change window dimensions
    fireEvent.change(xMinInput, { target: { value: '-5' } });
    fireEvent.change(xMaxInput, { target: { value: '5' } });
    
    expect(screen.getByLabelText('X Min')).toHaveValue(-5);
    expect(screen.getByLabelText('X Max')).toHaveValue(5);
    
    // Reset view
    const resetButton = screen.getByRole('button', { name: /Reset View/i });
    fireEvent.click(resetButton);
    
    expect(screen.getByLabelText('X Min')).toHaveValue(-10);
    expect(screen.getByLabelText('X Max')).toHaveValue(10);
  });
});
