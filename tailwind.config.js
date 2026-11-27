/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        fiserv: {
          orange: '#FF6600',
          orangeDark: '#E05500',
          navy: '#0B1F3A',
          slate: '#132B4C',
        }
      }
    },
  },
  plugins: [],
}
