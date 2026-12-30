/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: '#050505',
        cardDark: '#111111',
        violetDeep: '#0B0216',
        violetCard: '#1A0B2E',
        violetGlow: '#7C3AED',
        cyanCta: '#06B6D4',
        pinkCta: '#EC4899',
        mutedText: '#999999',
      },
      fontFamily: {
        aspekta: ['Aspekta', 'Plus Jakarta Sans', 'Syne', 'Inter', 'sans-serif'],
        sans: ['Aspekta', 'Plus Jakarta Sans', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
