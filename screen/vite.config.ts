import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// Paginile sunt servite de FastAPI la /dashboard și /screen, deci căi relative.
// În dezvoltare, /api merge prin proxy spre server (API_TARGET îl schimbă).
const target = process.env.API_TARGET || 'https://p91v0q251aw77z-8000.proxy.runpod.net';

export default defineConfig({
  base: './',
  server: { proxy: { '/api': { target, changeOrigin: true, secure: true } } },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    // două pagini: ecranul mare (/screen/) și telefonul din mulțime (/screen/live/)
    rollupOptions: { input: { main: resolve(__dirname, 'index.html'), live: resolve(__dirname, 'live/index.html') } },
  },
});
