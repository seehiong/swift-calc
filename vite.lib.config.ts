import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'SwiftCalc',
      formats: ['es', 'umd'],
      fileName: (format) => `swift-calc.${format}.js`,
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'chart.js', 'react-chartjs-2', 'mathjs', 'lucide-react'],
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
          'chart.js': 'Chart',
          'react-chartjs-2': 'ReactChartjs2',
          'mathjs': 'math',
          'lucide-react': 'LucideReact',
        },
      },
    },
  },
});
