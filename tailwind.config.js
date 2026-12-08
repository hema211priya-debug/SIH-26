/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        midnight: {
          DEFAULT: '#0A192F',
          dark: '#081A2B',
        },
        slate: {
          DEFAULT: '#4A5568',
          light: '#6B7A8F',
          dark: '#2C3748',
        },
        parchment: {
          DEFAULT: '#F7FAFC',
        },
        navy: {
          DEFAULT: '#1B1F4B',
          light: '#2A306D',
          dark: '#0F122F',
        },
        gold: {
          DEFAULT: '#D4AF37',
          light: '#E6C657',
        },
        teal: {
          DEFAULT: '#2FA8A0',
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'serif'],
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
