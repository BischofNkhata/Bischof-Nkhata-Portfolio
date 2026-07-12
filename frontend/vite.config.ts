import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Proxy /uploads/* → backend so PDF iframes are same-origin (avoids
      // X-Frame-Options / CSP cross-origin blocks in the dev server).
      '/uploads': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
})
