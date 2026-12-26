import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './', // works in any folder, such as GitHub Pages
  plugins: [react()],
  server: { port: 3000 },
  optimizeDeps: { exclude: ['yourinternetcompanion-backend'] },
});
