import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'SwiftCalc',
      formats: ['es', 'umd'],
      fileName: (format) => `swift-calc.${format}.js`,
    },
    rollupOptions: {
      // Bundle the Math.js factories. Its browser global lacks the dependency
      // collection needed to configure the same decimal precision as ESM.
      external: ['react', 'react-dom', 'chart.js', 'react-chartjs-2', 'lucide-react'],
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
          'chart.js': 'Chart',
          'react-chartjs-2': 'ReactChartjs2',
          'lucide-react': 'LucideReact',
        },
      },
    },
  },
});
