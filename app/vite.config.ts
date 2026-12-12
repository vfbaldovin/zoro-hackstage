import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// În producție pagina stă la /app pe același server cu /api și /files (fără CORS).
// În dezvoltare, /api și /files merg prin proxy spre serverul lui Virgil (sau API_TARGET).
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')
  const target = env.API_TARGET || 'https://p91v0q251aw77z-8000.proxy.runpod.net'
  return {
    base: './',
    plugins: [react(), tailwindcss()],
    server: {
      host: true,
      port: 5173,
      proxy: {
        '/api': { target, changeOrigin: true, secure: true },
        '/files': { target, changeOrigin: true, secure: true },
      },
    },
    build: { target: 'es2020', chunkSizeWarningLimit: 900 },
  }
})
