/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Prompt', 'Inter', 'system-ui', 'sans-serif']
      },
      colors: {
        brand: {
          bg: '#070B14',
          surface: '#111827',
          card: '#121A2C',
          cyan: '#00D4FF',
          pink: '#FF1E6E'
        }
      }
    }
  },
  plugins: []
};

