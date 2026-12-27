/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        dark: {
          900: '#09090B',
          800: '#111113',
          700: '#151518',
          600: '#18181B',
          500: '#1C1C20',
          border: '#27272A',
        },
        accent: {
          purple: '#8B5CF6',
          blue: '#3B82F6',
          cyan: '#06B6D4',
          green: '#10B981',
          red: '#EF4444',
          amber: '#F59E0B',
        },
        // Application design tokens
        ink: { 0: '#08090B', 1: '#0E0F13', 2: '#15171C', 3: '#1D2027' },
        line: { DEFAULT: 'rgba(255,255,255,0.07)', strong: 'rgba(255,255,255,0.13)' },
        hi: '#F4F5F7',
        mid: '#A6ACB9',
        low: '#7F8695',
        iris: { DEFAULT: '#8B7FF0', soft: '#B9B2F5', deep: '#7366E3' },
        mint: '#34D399',
        coral: '#F87171',
        gold: '#FBBF24'
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', '-apple-system', 'sans-serif'],
        body: ['Inter', '-apple-system', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
