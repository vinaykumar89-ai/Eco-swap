/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ground: '#0A0C0E',
        ground2: '#101317',
        ink: '#EDE7DC',
        ink2: '#9EA5A8',
        muted: '#6C7378',
        amber: '#E8913C',
        teal: '#2E6B72',
      },
      fontFamily: {
        syne: ['Syne', 'sans-serif'],
        sora: ['Sora', 'sans-serif'],
      },
      boxShadow: {
        deck: '0 24px 48px -12px rgba(0, 0, 0, 0.72)',
      },
    },
  },
  plugins: [],
}
