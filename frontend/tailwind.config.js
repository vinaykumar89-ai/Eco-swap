/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: '#01472e',
        sage: '#ccd5ae',
        olive: '#e9edc9',
        cream: '#fefae0',
        moss: '#a3b18a',
        eco: {
          50: '#fefae0',
          100: '#e9edc9',
          500: '#01472e',
          600: '#01472e',
          700: '#013824',
          800: '#012c1c',
          900: '#01472e',
        },
        earth: {
          50: '#fefae0',
          100: '#e9edc9',
          200: '#ccd5ae',
          300: '#a3b18a',
          400: '#a3b18a',
          500: '#01472e',
          600: '#01472e',
          700: '#01472e',
          800: '#01472e',
          900: '#01472e',
        },
      },
      fontFamily: {
        anton: ['Anton', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        forest: '0 25px 50px -12px rgba(1, 71, 46, 0.2)',
      },
    },
  },
  plugins: [],
}
