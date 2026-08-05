import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/ia-low-code-workshop/',
  plugins: [react()],
  build: {outDir: 'dist', chunkSizeWarningLimit: 1400},
});
