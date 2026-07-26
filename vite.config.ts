import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  base: '/swift-calc/',
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  build: {
    rollupOptions: {
      output: {
        // mathjs is by far the largest dependency and changes far less often
        // than app code. Splitting it out keeps it cached across deploys
        // instead of being re-downloaded with every app change.
        manualChunks: {
          mathjs: ['mathjs'],
          react: ['react', 'react-dom'],
        },
      },
    },
  },
});
