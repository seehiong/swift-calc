// src/components/calculators/ConversionCalculator.tsx

import React, { useState } from 'react';
import type { BigNumber } from 'mathjs';
import type { ConversionCategory } from '../../types/calculator';
import { bignumber, parseOperand } from '../../utils/numbers';

interface ConversionCalculatorProps {
  calculate: (expression: string) => string;
}

const conversionCategories: ConversionCategory[] = [
  {
    name: 'Length',
    units: [
      { name: 'Meter', symbol: 'm', factor: 1 },
      { name: 'Kilometer', symbol: 'km', factor: 1000 },
      { name: 'Centimeter', symbol: 'cm', factor: 0.01 },
      { name: 'Millimeter', symbol: 'mm', factor: 0.001 },
      // Imperial factors are exact by definition (international yard and
      // pound agreement, 1959); use the full values rather than rounded ones.
      { name: 'Inch', symbol: 'in', factor: 0.0254 },
      { name: 'Foot', symbol: 'ft', factor: 0.3048 },
      { name: 'Yard', symbol: 'yd', factor: 0.9144 },
      { name: 'Mile', symbol: 'mi', factor: 1609.344 },
    ],
  },
  {
    name: 'Weight',
    units: [
      { name: 'Kilogram', symbol: 'kg', factor: 1 },
      { name: 'Gram', symbol: 'g', factor: 0.001 },
      { name: 'Pound', symbol: 'lb', factor: 0.45359237 },
      { name: 'Ounce', symbol: 'oz', factor: 0.028349523125 },
      { name: 'Stone', symbol: 'st', factor: 6.35029318 },
      { name: 'Ton', symbol: 't', factor: 1000 },
    ],
  },
  {
    name: 'Temperature',
    units: [
      { name: 'Celsius', symbol: '°C', factor: 1 },
      { name: 'Fahrenheit', symbol: '°F', factor: 1 },
      { name: 'Kelvin', symbol: 'K', factor: 1 },
    ],
  },
  {
    name: 'Area',
    units: [
      { name: 'Square Meter', symbol: 'm²', factor: 1 },
      { name: 'Square Kilometer', symbol: 'km²', factor: 1000000 },
      { name: 'Square Centimeter', symbol: 'cm²', factor: 0.0001 },
      { name: 'Square Inch', symbol: 'in²', factor: 0.00064516 },
      { name: 'Square Foot', symbol: 'ft²', factor: 0.09290304 },
      { name: 'Acre', symbol: 'acre', factor: 4046.8564224 },
      { name: 'Hectare', symbol: 'ha', factor: 10000 },
    ],
  },
  {
    name: 'Volume',
    units: [
      { name: 'Liter', symbol: 'L', factor: 1 },
      { name: 'Milliliter', symbol: 'mL', factor: 0.001 },
      { name: 'Gallon (US)', symbol: 'gal', factor: 3.785411784 },
      { name: 'Quart (US)', symbol: 'qt', factor: 0.946352946 },
      { name: 'Pint (US)', symbol: 'pt', factor: 0.473176473 },
      { name: 'Cup (US)', symbol: 'cup', factor: 0.2365882365 },
      { name: 'Fluid Ounce (US)', symbol: 'fl oz', factor: 0.0295735295625 },
    ],
  },
  {
    name: 'Time',
    units: [
      { name: 'Second', symbol: 's', factor: 1 },
      { name: 'Minute', symbol: 'min', factor: 60 },
      { name: 'Hour', symbol: 'h', factor: 3600 },
      { name: 'Day', symbol: 'd', factor: 86400 },
      { name: 'Week', symbol: 'wk', factor: 604800 },
      { name: 'Month', symbol: 'mo', factor: 2629746 },
      { name: 'Year', symbol: 'yr', factor: 31556952 },
    ],
  },
];

export const ConversionCalculator: React.FC<ConversionCalculatorProps> = () => {
  const [selectedCategory, setSelectedCategory] = useState(conversionCategories[0]);
  const [fromUnit, setFromUnit] = useState(selectedCategory.units[0]);
  const [toUnit, setToUnit] = useState(selectedCategory.units[1]);

  // Store separate input values for each category to keep them isolated
  const [categoryInputs, setCategoryInputs] = useState<Record<string, string>>({
    Length: '1',
    Weight: '1',
    Temperature: '1',
    Area: '1',
    Volume: '1',
    Time: '1',
  });

  const inputValue = categoryInputs[selectedCategory.name] || '';

  const updateInputValue = (value: string) => {
    setCategoryInputs((prev) => ({
      ...prev,
      [selectedCategory.name]: value,
    }));
  };

  const convertTemperature = (value: BigNumber, from: string, to: string) => {
    let celsius = value;
    if (from === '°F') celsius = value.minus(32).times(5).div(9);
    if (from === 'K') celsius = value.minus(273.15);

    if (to === '°F') return celsius.times(9).div(5).plus(32);
    if (to === 'K') return celsius.plus(273.15);
    return celsius;
  };

  // Derive every display from the current input and units. Decimal arithmetic
  // keeps the intermediate base value in range even for very large inputs.
  const convert = (text: string) => {
    if (parseOperand(text) === undefined) return;
    const value = bignumber(text);
    if (fromUnit === toUnit) return value.toString();

    const temperature = selectedCategory.name === 'Temperature';
    const converted = temperature
      ? convertTemperature(value, fromUnit.symbol, toUnit.symbol)
      : value.times(fromUnit.factor).div(toUnit.factor);
    const numeric = converted.toNumber();
    if (!Number.isFinite(numeric)) return;

    // Keep the usual precision for ordinary values. Use significant digits
    // when fixed places would leave fewer than two digits of precision.
    const places = temperature ? 4 : 8;
    if (converted.abs().lt(10 ** (1 - places))) {
      return converted.toSignificantDigits(places).toString();
    }
    // Never strip trailing zeros from a formatted exponent.
    if (Math.abs(numeric) >= 1e21) return numeric.toString();
    return converted.toDecimalPlaces(places).toString();
  };

  const result = convert(inputValue);

  const handleCategoryChange = (category: ConversionCategory) => {
    if (category === selectedCategory) return;
    setSelectedCategory(category);
    setFromUnit(category.units[0]);
    setToUnit(category.units[1] || category.units[0]);
  };

  const swapUnits = () => {
    const temp = fromUnit;
    setFromUnit(toUnit);
    setToUnit(temp);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Category Selection */}
      <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-md p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800/80 shadow-md">
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-4">Conversion Categories</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {conversionCategories.map((category) => (
            <button
              key={category.name}
              onClick={() => handleCategoryChange(category)}
              className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] ${
                selectedCategory.name === category.name
                  ? 'bg-gradient-to-r from-blue-500 to-indigo-600 dark:from-blue-600 dark:to-indigo-500 text-white shadow-md'
                  : 'bg-slate-100 dark:bg-slate-850/60 text-slate-700 dark:text-slate-300 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 border border-slate-200/40 dark:border-slate-855/40'
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>
      </div>

      {/* Conversion Interface */}
      <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-md p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/80 shadow-md">
        <h3 className="text-xl font-extrabold mb-5 text-blue-600 dark:text-blue-400">{selectedCategory.name} Conversion</h3>
        
        <div className="grid md:grid-cols-3 gap-6 items-end">
          {/* From Unit */}
          <div>
            <label className="block text-xs font-bold text-slate-650 dark:text-slate-400 mb-2 uppercase tracking-wide">From</label>
            <input
              type="number"
              value={inputValue}
              onChange={(e) => updateInputValue(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white/70 dark:bg-slate-955/60 border border-slate-300 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 transition-all duration-200 mb-2.5"
              placeholder="Enter value"
            />
            <select
              value={fromUnit.name}
              onChange={(e) => setFromUnit(selectedCategory.units.find(u => u.name === e.target.value)!)}
              className="w-full px-3.5 py-2.5 bg-white/70 dark:bg-slate-950/60 border border-slate-300 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 text-slate-800 dark:text-slate-100 transition-all duration-200"
            >
              {selectedCategory.units.map((unit) => (
                <option key={unit.name} value={unit.name} className="dark:bg-slate-900">
                  {unit.name} ({unit.symbol})
                </option>
              ))}
            </select>
          </div>

          {/* Swap Button */}
          <div className="flex justify-center md:pb-2.5">
            <button
              onClick={swapUnits}
              className="px-5 py-3 bg-slate-500 hover:bg-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-xl transition-all duration-200 shadow-sm font-semibold active:scale-95 text-lg"
              title="Swap units"
            >
              ⇄
            </button>
          </div>

          {/* To Unit */}
          <div>
            <label className="block text-xs font-bold text-slate-655 dark:text-slate-400 mb-2 uppercase tracking-wide">To</label>
            <div className="w-full px-3.5 py-2.5 border border-slate-300 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-950/60 mb-2.5 min-h-[2.75rem] flex items-center shadow-inner">
              <span className="text-xl font-mono font-extrabold text-blue-600 dark:text-blue-400">
                {result ?? (inputValue ? 'Out of range' : '—')}
              </span>
            </div>
            <select
              value={toUnit.name}
              onChange={(e) => setToUnit(selectedCategory.units.find(u => u.name === e.target.value)!)}
              className="w-full px-3.5 py-2.5 bg-white/70 dark:bg-slate-950/60 border border-slate-300 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 text-slate-800 dark:text-slate-100 transition-all duration-200"
            >
              {selectedCategory.units.map((unit) => (
                <option key={unit.name} value={unit.name} className="dark:bg-slate-900">
                  {unit.name} ({unit.symbol})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Conversion Formula */}
        {result && (
          <div className="mt-6 p-4 bg-blue-500/10 dark:bg-blue-400/10 border border-blue-500/20 dark:border-blue-400/20 rounded-xl">
            <p className="text-sm text-blue-800 dark:text-blue-300 font-medium">
              <strong>Result:</strong> {inputValue} {fromUnit.symbol} = {result} {toUnit.symbol}
            </p>
          </div>
        )}

        {/* Quick Conversions */}
        <div className="mt-6 border-t border-slate-200/50 dark:border-slate-800/50 pt-5">
          <h4 className="font-bold text-slate-700 dark:text-slate-300 mb-3 text-sm">Quick Conversions</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
            {[1, 10, 100, 1000].map((quickValue) => (
              <button
                key={quickValue}
                onClick={() => updateInputValue(quickValue.toString())}
                className="p-2.5 bg-slate-100/70 dark:bg-slate-950/50 hover:bg-slate-200/70 dark:hover:bg-slate-800/70 text-slate-650 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 border border-slate-200/40 dark:border-slate-850/40 rounded-xl transition-all duration-200 text-xs font-semibold text-center cursor-pointer"
              >
                {quickValue} {fromUnit.symbol} → {convert(quickValue.toString())} {toUnit.symbol}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
