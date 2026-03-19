/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eff8ff',
          100: '#dbeefe',
          300: '#78c0ff',
          500: '#1877f2',
          600: '#1457b7',
          700: '#11408a',
        },
      },
      boxShadow: {
        soft: '0 14px 38px rgba(15, 23, 42, 0.11)',
      },
    },
  },
  plugins: [],
};
