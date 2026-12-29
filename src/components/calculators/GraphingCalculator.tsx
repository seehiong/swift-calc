// src/components/calculators/GraphingCalculator.tsx

import React, { useState } from 'react';
import { Line } from 'react-chartjs-2';
import { compileGraphExpression } from '../../utils/mathjs';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions,
} from 'chart.js';
import { GraphFunction } from '../../types/calculator';
import { Plus, Eye, EyeOff, Trash2 } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface GraphingCalculatorProps {
  calculate: (expression: string) => string;
  isDarkMode: boolean;
}

function sampleFunction(expression: string, xValues: number[]): (number | null)[] {
  let compiled;
  try {
    compiled = compileGraphExpression(expression);
  } catch {
    // Incomplete expressions are normal while the user is typing.
    return xValues.map(() => null);
  }

  return xValues.map(x => {
    try {
      const result = compiled.evaluate({ x });
      return typeof result === 'number' && Number.isFinite(result) ? result : null;
    } catch {
      return null;
    }
  });
}

export const GraphingCalculator: React.FC<GraphingCalculatorProps> = ({ isDarkMode }) => {
  const [functions, setFunctions] = useState<GraphFunction[]>([
    { id: '1', expression: 'x^2', color: '#3B82F6', visible: true },
  ]);
  const [newFunction, setNewFunction] = useState('');
  const [xMin, setXMin] = useState(-10);
  const [xMax, setXMax] = useState(10);
  const [yMin, setYMin] = useState(-10);
  const [yMax, setYMax] = useState(10);

  const colors = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899'];

  const generateGraphData = () => {
    const step = (xMax - xMin) / 400;
    const xValues: number[] = [];
    for (let x = xMin; x <= xMax; x += step) {
      xValues.push(x);
    }

    const datasets = functions
      .filter(func => func.visible)
      .map((func) => {
        const yValues = sampleFunction(func.expression, xValues);

        return {
          label: `y = ${func.expression}`,
          data: yValues,
          borderColor: func.color,
          backgroundColor: func.color + '20',
          borderWidth: 2,
          fill: false,
          tension: 0,
          pointRadius: 0,
          pointHoverRadius: 4,
        };
      });

    return {
      labels: xValues.map(x => x.toFixed(2)),
      datasets,
    };
  };

  const chartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: isDarkMode ? '#F8FAFC' : '#0F172A',
          font: {
            weight: 'bold',
          },
        },
      },
      tooltip: {
        mode: 'index',
        intersect: false,
      },
    },
    scales: {
      x: {
        type: 'linear',
        position: 'center',
        min: xMin,
        max: xMax,
        grid: {
          color: isDarkMode ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
        },
        ticks: {
          color: isDarkMode ? '#94A3B8' : '#64748B',
          stepSize: (xMax - xMin) / 10,
        },
      },
      y: {
        type: 'linear',
        position: 'center',
        min: yMin,
        max: yMax,
        grid: {
          color: isDarkMode ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
        },
        ticks: {
          color: isDarkMode ? '#94A3B8' : '#64748B',
          stepSize: (yMax - yMin) / 10,
        },
      },
    },
    interaction: {
      mode: 'nearest',
      axis: 'x',
      intersect: false,
    },
  };

  const addFunction = () => {
    if (newFunction.trim()) {
      const newFunc: GraphFunction = {
        id: Date.now().toString(),
        expression: newFunction.trim(),
        color: colors[functions.length % colors.length],
        visible: true,
      };
      setFunctions([...functions, newFunc]);
      setNewFunction('');
    }
  };

  const removeFunction = (id: string) => {
    setFunctions(functions.filter(func => func.id !== id));
  };

  const toggleVisibility = (id: string) => {
    setFunctions(functions.map(func =>
      func.id === id ? { ...func, visible: !func.visible } : func
    ));
  };

  const updateExpression = (id: string, expression: string) => {
    setFunctions(functions.map(func =>
      func.id === id ? { ...func, expression } : func
    ));
  };

  const resetView = () => {
    setXMin(-10);
    setXMax(10);
    setYMin(-10);
    setYMax(10);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Function Input */}
      <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-md p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800/80 shadow-md">
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-4">Functions</h3>
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            value={newFunction}
            onChange={(e) => setNewFunction(e.target.value)}
            placeholder="Enter function (e.g., x^2, sin(x), 2*x + 1)"
            className="flex-1 px-3.5 py-2 bg-white/70 dark:bg-slate-950/60 border border-slate-300 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 transition-all duration-200"
            onKeyPress={(e) => e.key === 'Enter' && addFunction()}
          />
          <button
            onClick={addFunction}
            className="px-4 py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-all duration-200 shadow-md hover:shadow-blue-500/10 font-semibold text-sm flex items-center gap-2 active:scale-98"
          >
            <Plus size={16} />
            Add
          </button>
        </div>

        {/* Function List */}
        <div className="space-y-2.5">
          {functions.map((func) => (
            <div key={func.id} className="flex items-center gap-2.5 p-2 bg-slate-50/50 dark:bg-slate-950/40 rounded-xl border border-slate-200/30 dark:border-slate-800/40">
              <div
                className="w-4 h-4 rounded-md shadow-inner flex-shrink-0"
                style={{ backgroundColor: func.color }}
              />
              <input
                type="text"
                value={func.expression}
                onChange={(e) => updateExpression(func.id, e.target.value)}
                className="flex-1 px-2.5 py-1 bg-white/50 dark:bg-slate-900/50 border border-slate-300/60 dark:border-slate-800/60 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 dark:focus:ring-blue-400 text-slate-800 dark:text-slate-200"
              />
              <button
                onClick={() => toggleVisibility(func.id)}
                className="p-2 hover:bg-slate-250/60 dark:hover:bg-slate-800/60 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 rounded-lg transition-colors"
                title="Toggle visibility"
              >
                {func.visible ? <Eye size={16} /> : <EyeOff size={16} />}
              </button>
              <button
                onClick={() => removeFunction(func.id)}
                className="p-2 hover:bg-red-50 dark:hover:bg-red-950/20 text-rose-500 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg transition-colors"
                title="Delete function"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* View Controls */}
      <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-md p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800/80 shadow-md">
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-4">View Window</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label htmlFor="xmin-input" className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-2 uppercase tracking-wide">X Min</label>
            <input
              id="xmin-input"
              type="number"
              value={xMin}
              onChange={(e) => setXMin(Number(e.target.value))}
              className="w-full px-3.5 py-2 bg-white/70 dark:bg-slate-950/60 border border-slate-300 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 text-slate-800 dark:text-slate-100 transition-all duration-200"
            />
          </div>
          <div>
            <label htmlFor="xmax-input" className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-2 uppercase tracking-wide">X Max</label>
            <input
              id="xmax-input"
              type="number"
              value={xMax}
              onChange={(e) => setXMax(Number(e.target.value))}
              className="w-full px-3.5 py-2 bg-white/70 dark:bg-slate-950/60 border border-slate-300 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 text-slate-800 dark:text-slate-100 transition-all duration-200"
            />
          </div>
          <div>
            <label htmlFor="ymin-input" className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-2 uppercase tracking-wide">Y Min</label>
            <input
              id="ymin-input"
              type="number"
              value={yMin}
              onChange={(e) => setYMin(Number(e.target.value))}
              className="w-full px-3.5 py-2 bg-white/70 dark:bg-slate-950/60 border border-slate-300 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 text-slate-800 dark:text-slate-100 transition-all duration-200"
            />
          </div>
          <div>
            <label htmlFor="ymax-input" className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-2 uppercase tracking-wide">Y Max</label>
            <input
              id="ymax-input"
              type="number"
              value={yMax}
              onChange={(e) => setYMax(Number(e.target.value))}
              className="w-full px-3.5 py-2 bg-white/70 dark:bg-slate-950/60 border border-slate-300 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 text-slate-800 dark:text-slate-100 transition-all duration-200"
            />
          </div>
        </div>
        <button
          onClick={resetView}
          className="mt-4 px-4 py-2.5 bg-slate-500 hover:bg-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-xl transition-all duration-200 shadow-sm font-semibold text-sm active:scale-98"
        >
          Reset View
        </button>
      </div>

      {/* Graph */}
      <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-md p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800/80 shadow-md">
        <div className="h-96">
          <Line data={generateGraphData()} options={chartOptions} />
        </div>
      </div>
    </div>
  );
};
