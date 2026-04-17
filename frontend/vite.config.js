import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/prims': 'http://localhost:5000',
      '/kruskal': 'http://localhost:5000',
    }
  }
})
