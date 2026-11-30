/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bank: {
          navy: '#1E3A5F',
          navyDark: '#152A45',
          navySoft: '#EEF3F8',
          teal: '#0F766E',
          tealLight: '#F0FDFA',
          bg: '#F8FAFC',
          border: '#E2E8F0',
        }
      }
    },
  },
  plugins: [],
}
