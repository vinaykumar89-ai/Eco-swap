/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        eco: {
          primary: '#2e7d32',
          hover: '#1b5e20',
          mint: '#c8e6c9',
          soft: '#e8f5e9',
          ink: '#1f2937',
        },
      },
      boxShadow: {
        card: '0 4px 20px -2px rgba(27, 94, 32, 0.08)',
      },
    },
  },
  plugins: [],
};
