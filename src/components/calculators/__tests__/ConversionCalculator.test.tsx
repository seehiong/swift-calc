// src/components/calculators/__tests__/ConversionCalculator.test.tsx

import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ConversionCalculator } from '../ConversionCalculator';

describe('ConversionCalculator', () => {
  const mockCalculate = vi.fn((expr) => expr);

  it('performs simple length conversions correctly', () => {
    render(<ConversionCalculator calculate={mockCalculate} />);
    
    expect(screen.getByText(/Length Conversion/i)).toBeInTheDocument();
    
    // Change input value to 1000
    const input = screen.getByPlaceholderText(/Enter value/);
    fireEvent.change(input, { target: { value: '1000' } });
    
    // Expect 1000 Meter (m) to Kilometer (km) = 1
    // (Default is from first unit [Meter] to second unit [Kilometer])
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText(/1000 m = 1 km/)).toBeInTheDocument();
  });

  it('performs temperature conversions correctly', () => {
    render(<ConversionCalculator calculate={mockCalculate} />);
    
    // Switch to Temperature category
    const tempCategoryButton = screen.getByRole('button', { name: 'Temperature' });
    fireEvent.click(tempCategoryButton);
    
    expect(screen.getByText(/Temperature Conversion/i)).toBeInTheDocument();
    
    // Change value to 100
    const input = screen.getByPlaceholderText(/Enter value/);
    fireEvent.change(input, { target: { value: '100' } });
    
    // Default is from Celsius (first unit) to Fahrenheit (second unit)
    // 100 °C = 212 °F
    expect(screen.getByText('212')).toBeInTheDocument();
    expect(screen.getByText(/100 °C = 212 °F/)).toBeInTheDocument();
  });

  it('swaps units correctly', () => {
    render(<ConversionCalculator calculate={mockCalculate} />);
    
    // Default Length: 1000 Meter = 1 Kilometer
    const input = screen.getByPlaceholderText(/Enter value/);
    fireEvent.change(input, { target: { value: '1' } });
    
    // Swap Meter and Kilometer
    const swapButton = screen.getByTitle('Swap units');
    fireEvent.click(swapButton);
    
    // Now it should convert 1 Kilometer to Meter = 1000
    expect(screen.getByText('1000')).toBeInTheDocument();
    expect(screen.getByText(/1 km = 1000 m/)).toBeInTheDocument();
  });

  it('updates input value on clicking quick conversion buttons', () => {
    render(<ConversionCalculator calculate={mockCalculate} />);
    
    // Click quick conversion button "10"
    const quickButton = screen.getByRole('button', { name: /10 m →/ });
    fireEvent.click(quickButton);
    
    const input = screen.getByPlaceholderText(/Enter value/) as HTMLInputElement;
    expect(input.value).toBe('10');
  });

  /** Pick the from/to units by their visible option label. */
  const selectUnits = (from: string, to: string) => {
    const selects = screen.getAllByRole('combobox');
    fireEvent.change(selects[0], { target: { value: from } });
    fireEvent.change(selects[1], { target: { value: to } });
  };

  // Regression: several imperial factors were stored rounded (mile as 1609.34
  // rather than the exact 1609.344), which showed up as drift at scale.
  it('uses the exact mile definition', () => {
    render(<ConversionCalculator calculate={mockCalculate} />);
    selectUnits('Mile', 'Meter');
    fireEvent.change(screen.getByPlaceholderText(/Enter value/), { target: { value: '100' } });

    // 100 miles is exactly 160934.4 m; the rounded factor gave 160934.
    expect(screen.getByText(/100 mi = 160934\.4 m/)).toBeInTheDocument();
  });

  it('uses the exact pound definition', () => {
    render(<ConversionCalculator calculate={mockCalculate} />);
    const weight = screen.getByRole('button', { name: 'Weight' });
    fireEvent.click(weight);
    selectUnits('Pound', 'Kilogram');
    fireEvent.change(screen.getByPlaceholderText(/Enter value/), { target: { value: '10000' } });

    expect(screen.getByText(/10000 lb = 4535\.9237 kg/)).toBeInTheDocument();
  });

  it('round-trips inches to centimetres exactly', () => {
    render(<ConversionCalculator calculate={mockCalculate} />);
    selectUnits('Inch', 'Centimeter');
    fireEvent.change(screen.getByPlaceholderText(/Enter value/), { target: { value: '1' } });

    expect(screen.getByText(/1 in = 2\.54 cm/)).toBeInTheDocument();
  });

  it('converts Fahrenheit back to Celsius', () => {
    render(<ConversionCalculator calculate={mockCalculate} />);
    fireEvent.click(screen.getByRole('button', { name: 'Temperature' }));
    selectUnits('Fahrenheit', 'Celsius');
    fireEvent.change(screen.getByPlaceholderText(/Enter value/), { target: { value: '32' } });

    expect(screen.getByText(/32 °F = 0 °C/)).toBeInTheDocument();
  });

  it('converts Celsius to Kelvin', () => {
    render(<ConversionCalculator calculate={mockCalculate} />);
    fireEvent.click(screen.getByRole('button', { name: 'Temperature' }));
    selectUnits('Celsius', 'Kelvin');
    fireEvent.change(screen.getByPlaceholderText(/Enter value/), { target: { value: '0' } });

    expect(screen.getByText(/0 °C = 273\.15 K/)).toBeInTheDocument();
  });

  it('hides the result when the input is cleared', () => {
    render(<ConversionCalculator calculate={mockCalculate} />);
    const input = screen.getByPlaceholderText(/Enter value/);

    fireEvent.change(input, { target: { value: '1000' } });
    expect(screen.getByText(/1000 m = 1 km/)).toBeInTheDocument();

    fireEvent.change(input, { target: { value: '' } });
    expect(screen.queryByText(/= 1 km/)).not.toBeInTheDocument();
  });

  it('maintains separate, isolated input values for each category', () => {
    render(<ConversionCalculator calculate={mockCalculate} />);
    
    const input = screen.getByPlaceholderText(/Enter value/) as HTMLInputElement;
    
    // 1. Set Length input to '15'
    fireEvent.change(input, { target: { value: '15' } });
    expect(input.value).toBe('15');
    
    // 2. Switch category to Temperature
    const tempCategoryButton = screen.getByRole('button', { name: 'Temperature' });
    fireEvent.click(tempCategoryButton);
    
    // 3. Confirm Temperature input value is still default '1' (not '15')
    expect(input.value).toBe('1');
    
    // 4. Switch back to Length
    const lengthCategoryButton = screen.getByRole('button', { name: 'Length' });
    fireEvent.click(lengthCategoryButton);
    
    // 5. Confirm Length input value remains '15'
    expect(input.value).toBe('15');
  });
});
