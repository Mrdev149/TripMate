/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#152235',
        canvas: '#f5f7fb',
        brand: { DEFAULT: '#2457d6', dark: '#173fa8', soft: '#eaf0ff' },
      },
      boxShadow: { card: '0 10px 30px rgba(21, 34, 53, .07)' },
    },
  },
  plugins: [],
}