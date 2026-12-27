import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The API runs on its own port in development; in production both share one origin.
const api = { '/api': { target: process.env.API_URL || 'http://localhost:5000' } }

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: api
  },
  preview: { proxy: api },
  build: {
    sourcemap: false, // the source stays out of the public site
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/ },
            { name: 'motion', test: /node_modules[\\/](framer-motion|motion-dom|motion-utils)[\\/]/ }
          ]
        }
      }
    }
  }
})
