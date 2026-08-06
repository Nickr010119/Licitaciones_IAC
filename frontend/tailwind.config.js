/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      spacing: {
        '4.5': '1.125rem',
        '3.5': '0.875rem',
        '2.5': '0.625rem',
        '1.5': '0.375rem',
        '0.5': '0.125rem',
      },
      boxShadow: {
        '2xs': '0 1px 2px 0 rgb(0 0 0 / 0.03)',
      },
      colors: {
        brand: {
          dark: '#2b1f1c',
          accent: '#f6b31e',
          light: '#ffffff',
        }
      }
    },
  },
  plugins: [],
};
