import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ConversionCalculator } from '../ConversionCalculator';

const category = (name: string) => fireEvent.click(screen.getByText(name, { selector: 'button' }));
const change = (element: HTMLElement, value: string) => fireEvent.change(element, { target: { value } });
const enter = (value: string) => change(screen.getByRole('spinbutton'), value);
const result = () => screen.getByText('To').nextElementSibling?.textContent;
const detail = () => screen.queryByText('Result:')?.parentElement?.textContent;

function openConverter(name: string, from?: string, to?: string) {
  render(<ConversionCalculator calculate={vi.fn()} />);
  if (name !== 'Length') category(name);
  const [source, target] = screen.getAllByRole('combobox');
  if (from) change(source, from);
  if (to) change(target, to);
  return { source, target };
}

describe('BUG-28 active category selection', () => {
  it('retains the original 1 meter to 0.001 kilometer result on repeated Length clicks', () => {
    openConverter('Length');
    expect(result()).toBe('0.001');
    category('Length');
    category('Length');
    expect(result()).toBe('0.001');
    expect(detail()).toBe('Result: 1 m = 0.001 km');
  });

  it.each([
    ['Length', 'Inch', 'Centimeter', '2', '5.08'],
    ['Weight', 'Gram', 'Kilogram', '250', '0.25'],
    ['Temperature', 'Fahrenheit', 'Celsius', '-40', '-40'],
    ['Area', 'Hectare', 'Square Meter', '2.5', '25000'],
    ['Volume', 'Gallon (US)', 'Liter', '1', '3.78541178'],
    ['Time', 'Day', 'Hour', '2', '48'],
  ])('keeps the input and chosen units in %s', (name, from, to, input, expected) => {
    const { source, target } = openConverter(name, from, to);
    enter(input);
    expect(result()).toBe(expected);
    const original = detail();
    category(name);
    expect(source).toHaveValue(from);
    expect(target).toHaveValue(to);
    expect(screen.getByRole('spinbutton')).toHaveValue(Number(input));
    expect(result()).toBe(expected);
    expect(detail()).toBe(original);
  });

  it('preserves swapped units and quick selections when clicking the active category', () => {
    openConverter('Length');
    fireEvent.click(screen.getByTitle('Swap units'));
    fireEvent.click(screen.getByText(/10 km →/));
    category('Length');
    expect(detail()).toBe('Result: 10 km = 10000 m');
  });

  it('recomputes when changing categories even when both inputs are 1', () => {
    openConverter('Length');
    category('Weight');
    expect(detail()).toBe('Result: 1 kg = 1000 g');
    category('Length');
    expect(detail()).toBe('Result: 1 m = 0.001 km');
  });

  it('restores isolated inputs and default units on a real category change', () => {
    openConverter('Length', 'Foot', 'Inch');
    enter('25');
    category('Temperature');
    enter('-40');
    category('Length');
    expect(detail()).toBe('Result: 25 m = 0.025 km');
    category('Temperature');
    expect(detail()).toBe('Result: -40 °C = -40 °F');
  });
});

describe('BUG-29 small results and consistent formatting', () => {
  it('preserves one square centimeter in square kilometers', () => {
    openConverter('Area', 'Square Centimeter', 'Square Kilometer');
    expect(Number(result())).toBe(1e-10);
    expect(detail()).toBe(`Result: 1 cm² = ${result()} km²`);
  });

  it.each(['1', '10', '100', '1000'])('matches the %s cm² quick result after selection', input => {
    openConverter('Area', 'Square Centimeter', 'Square Kilometer');
    const quick = screen.getByText(new RegExp('^' + input + ' cm² →'));
    fireEvent.click(quick);
    expect(Number(result())).toBe(Number(input + 'e-10'));
    expect(quick.textContent).toBe(`${input} cm² → ${result()} km²`);
    expect(detail()).toBe(`Result: ${input} cm² = ${result()} km²`);
  });

  it.each([
    ['Length', 'Millimeter', 'Kilometer', '-0.0001', -1e-10],
    ['Weight', 'Gram', 'Ton', '1e-10', 1e-16],
    ['Area', 'Square Centimeter', 'Square Kilometer', '-1', -1e-10],
    ['Volume', 'Milliliter', 'Liter', '1e-100', 1e-103],
    ['Time', 'Second', 'Hour', '3.6e-20', 1e-23],
    ['Temperature', 'Fahrenheit', 'Celsius', '32.000018', 0.00001],
    ['Temperature', 'Kelvin', 'Celsius', '273.14999', -0.00001],
    ['Length', 'Meter', 'Kilometer', '5e-321', 5e-324],
    ['Length', 'Millimeter', 'Meter', '0.0000099', 9.9e-9],
  ] as const)('keeps a nonzero %s conversion from %s to %s for %s', (name, from, to, input, expected) => {
    openConverter(name, from, to);
    enter(input);
    expect(Number(result())).toBe(expected);
    expect(detail()).toContain(` = ${result()} `);
  });

  it.each(['1', '10', '100', '1000'])('matches the %s °F quick result and main precision', input => {
    openConverter('Temperature', 'Fahrenheit', 'Celsius');
    const quick = screen.getByText(new RegExp('^' + input + ' °F →'));
    fireEvent.click(quick);
    if (input === '1') expect(result()).toBe('-17.2222');
    expect(quick.textContent).toBe(`${input} °F → ${result()} °C`);
    expect(detail()).toBe(`Result: ${input} °F = ${result()} °C`);
  });

  it.each(['Length', 'Weight', 'Area', 'Volume', 'Time'])('keeps exact zero in %s', name => {
    openConverter(name);
    enter('0');
    expect(result()).toBe('0');
    expect(detail()).toContain(' = 0 ');
  });

  it.each([
    ['Celsius', 'Fahrenheit', '0', '32'],
    ['Celsius', 'Kelvin', '-273.15', '0'],
    ['Fahrenheit', 'Celsius', '32', '0'],
    ['Fahrenheit', 'Kelvin', '-459.67', '0'],
    ['Kelvin', 'Celsius', '0', '-273.15'],
    ['Kelvin', 'Fahrenheit', '0', '-459.67'],
    ['Celsius', 'Fahrenheit', '-10', '14'],
  ])('preserves %s to %s at %s', (from, to, input, expected) => {
    openConverter('Temperature', from, to);
    enter(input);
    expect(result()).toBe(expected);
  });
});

describe('BUG-30 exponent integrity, identity and range', () => {
  it.each(['1e30', '-1e30', '3.45e40', '1e100', '1.23e200', '1e300', '1e-30', '1e-100', '1e-300'])(
    'preserves the full exponent of %s meters in meters',
    input => {
      openConverter('Length', 'Meter', 'Meter');
      enter(input);
      expect(Number(result())).toBe(Number(input));
      expect(detail()).toBe(`Result: ${input} m = ${result()} m`);
    },
  );

  it.each(['Length', 'Weight', 'Temperature', 'Area', 'Volume', 'Time'])(
    'preserves a high-precision decimal for every %s identity conversion',
    name => {
      const { source, target } = openConverter(name);
      const input = '1.2345678901234567';
      enter(input);
      for (const option of (source as HTMLSelectElement).options) {
        change(source, option.value);
        change(target, option.value);
        expect(result(), option.value).toBe(input);
      }
    },
  );

  it.each([
    ['Length', 'Kilometer', 'Meter', '1e27', 1e30],
    ['Area', 'Square Kilometer', 'Square Meter', '-1e24', -1e30],
    ['Temperature', 'Celsius', 'Fahrenheit', '1e30', 1.8e30],
    ['Length', 'Mile', 'Kilometer', '1e307', 1.609344e307],
    ['Weight', 'Ton', 'Ton', '1e308', 1e308],
    ['Temperature', 'Fahrenheit', 'Fahrenheit', '1e308', 1e308],
    ['Temperature', 'Fahrenheit', 'Celsius', '9e307', 5e307],
  ] as const)('keeps finite %s results from %s to %s at %s', (name, from, to, input, expected) => {
    openConverter(name, from, to);
    enter(input);
    expect(Number(result())).toBe(expected);
    expect(detail()).toContain(` = ${result()} `);
  });

  it.each([
    ['Length', 'Kilometer', 'Meter'],
    ['Temperature', 'Celsius', 'Fahrenheit'],
    ['Area', 'Square Kilometer', 'Square Centimeter'],
  ])('clears overflow in %s and recovers on valid input', (name, from, to) => {
    openConverter(name, from, to);
    const original = detail();
    enter('1e308');
    expect(result()).toBe('Out of range');
    expect(detail()).toBeUndefined();
    enter('1');
    expect(detail()).toBe(original);
  });

  it.each(['', '1e', '1e309'])('clears the previous value for empty or invalid input "%s"', input => {
    openConverter('Length');
    enter(input);
    expect(detail()).toBeUndefined();
    expect(result()).toBe('—');
    enter('1');
    expect(result()).toBe('0.001');
  });
});
