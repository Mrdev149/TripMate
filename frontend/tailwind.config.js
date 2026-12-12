/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#152235',
        canvas: 'transparent',
        brand: {
          DEFAULT: 'rgb(var(--app-brand-rgb, 36 87 214) / <alpha-value>)',
          dark: 'rgb(var(--app-brand-dark-rgb, 23 63 168) / <alpha-value>)',
          soft: 'rgb(var(--app-brand-soft-rgb, 234 240 255) / <alpha-value>)',
        },
      },
      boxShadow: { card: '0 10px 30px rgba(21, 34, 53, .07)' },
    },
  },
  plugins: [],
}