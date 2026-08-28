import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        configure(proxy) {
          proxy.on('error', (error, _req, res) => {
            if (res && !res.headersSent) {
              res.writeHead(503, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ detail: 'AgriSakhi backend is not running on port 8000.' }));
            }
            console.warn(`[AgriSakhi] API proxy unavailable: ${error.code || error.message}`);
          });
        },
      },
    },
  },
  preview: { port: 4173, strictPort: true },
});
