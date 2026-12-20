import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  root: 'client',
  plugins: [react(), tailwindcss()],
  server: {
    // While developing, React runs on port 5173 and sends API calls to Express on port 5000.
    proxy: { '/api': 'http://localhost:5000' },
  },
});
