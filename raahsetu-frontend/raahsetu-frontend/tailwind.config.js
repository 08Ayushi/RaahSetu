/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary:   '#F97316',   // Ahmedabad saffron-orange
        secondary: '#1E3A5F',   // Deep navy blue
        brts:      '#DC2626',   // BRTS red
        light:     '#FFF7ED',   // Warm off-white background
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
