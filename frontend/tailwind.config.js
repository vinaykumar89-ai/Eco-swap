/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        studioBg: '#0a0a0f',
        studioCard: '#14141d',
        skyAccent: '#0ea5e9',
        violetAccent: '#8B5CF6',
      },
      fontFamily: {
        cabinet: ['Cabinet Grotesk', 'Syne', 'Plus Jakarta Sans', 'sans-serif'],
        satoshi: ['Satoshi', 'Plus Jakarta Sans', 'Inter', 'sans-serif'],
        sans: ['Satoshi', 'Plus Jakarta Sans', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
