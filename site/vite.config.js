import { defineConfig } from 'vite';
// Căi relative: pagina merge la rădăcina peach-please.ro și deschisă local.
export default defineConfig({ base: './', build: { outDir: 'dist', emptyOutDir: true } });
