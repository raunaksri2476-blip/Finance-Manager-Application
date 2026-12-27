import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The API runs on its own port in development; in production both share one origin.
const api = { '/api': { target: process.env.API_URL || 'http://localhost:5000' } }

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: true,
    proxy: api
  },
  preview: { proxy: api },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          motion: ['framer-motion']
        }
      }
    }
  }
})
