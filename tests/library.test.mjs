import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { runInNewContext } from 'node:vm';
import { act, renderHook } from '@testing-library/react';
import { afterAll, beforeAll, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
let output;

// Exercise the actual production bundles without assuming dist is up to date.
beforeAll(() => {
  output = mkdtempSync(join(process.cwd(), 'node_modules', '.swift-calc-test-'));
  execFileSync(process.execPath, [
    'node_modules/vite/bin/vite.js', 'build', '-c', 'vite.lib.config.ts', '--outDir', output,
  ], { env: { ...process.env, NODE_ENV: 'production' } });
}, 60000);

afterAll(() => {
  if (output) rmSync(output, { recursive: true, force: true });
});

function verifyPrecision(library) {
  const { result } = renderHook(library.useCalculator);
  const calc = () => result.current;
  act(() => calc().setDisplay('1e-100'));
  act(() => calc().memoryAdd());
  act(() => calc().setDisplay('1'));
  act(() => calc().memoryAdd());
  act(() => calc().memorySubtract());
  expect(calc().memory).toBe(1e-100);
  expect(calc().calculateOnly('1/3')).toBe('0.33333333');
  expect(calc().calculateOnly('5e-324 + 1e308 - 1e308')).toBe('5e-324');
  expect(calc().calculateOnly('0.1 * 3 - 0.3')).toBe('0');
}

it('R6 preserves a small memory balance in the ES module', async () => {
  const url = pathToFileURL(join(output, 'swift-calc.es.js'));
  verifyPrecision(await import(/* @vite-ignore */ url.href));
});

it.each([true, false])('R6 preserves UMD precision with a Math.js global present: %s', withMath => {
  const browser = {
    React: require('react'),
    ReactChartjs2: require('react-chartjs-2'),
    Chart: require('chart.js'),
    LucideReact: require('lucide-react'),
  };
  if (withMath) browser.math = require('mathjs/lib/browser/math.js');
  runInNewContext(readFileSync(join(output, 'swift-calc.umd.js'), 'utf8'), browser);
  verifyPrecision(browser.SwiftCalc);
});
