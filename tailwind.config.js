/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        elitte: {
          red: '#CC0000',
          'red-dark': '#8B0000',
          'red-light': '#E53935',
          gold: '#C9A84C',
          'gold-light': '#E8C97A',
          'gold-dark': '#8B6914',
          dark: '#1A1A1A',
          gray: '#2D2D2D',
        },
      },
      fontFamily: {
        serif: ['Georgia', 'Times New Roman', 'serif'],
        display: ['Palatino Linotype', 'Palatino', 'Georgia', 'serif'],
        cinzel: ['Cinzel', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
}
