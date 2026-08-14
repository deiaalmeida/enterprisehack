/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#18212f',
        steel: '#4c6378',
        signal: '#0f766e',
        saffron: '#b7791f',
        berry: '#9f1239',
      },
      boxShadow: {
        panel: '0 1px 2px rgba(24, 33, 47, 0.08), 0 12px 28px rgba(24, 33, 47, 0.08)',
      },
    },
  },
  plugins: [],
};
