import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  define: { __MOCK__: JSON.stringify(mode === 'mock') },
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    proxy: { '/api': 'http://127.0.0.1:41671' },
  },
  preview: { proxy: { '/api': 'http://127.0.0.1:41671' } },
}))
