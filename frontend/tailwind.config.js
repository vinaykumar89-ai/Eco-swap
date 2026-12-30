/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ground: '#EFEFEE',
        stage: '#E4E4E2',
        ink: '#0D0D0F',
        ink2: '#43444A',
        mutedInk: '#6E6F76',
        signal: '#2F5BFF',
        signalDark: '#7C97FF',
      },
      fontFamily: {
        archivo: ['Archivo', 'sans-serif'],
        mono: ['IBM Plex Mono', 'monospace'],
        sans: ['Archivo', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
