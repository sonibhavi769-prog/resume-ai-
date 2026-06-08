/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#273469',
          dark: '#1E2749',
          light: 'rgba(39, 52, 105, 0.1)',
          hover: '#192244',
        },
        secondary: {
          DEFAULT: '#E4D9FF',
          dark: '#c7baff',
          light: '#F5F2FF',
        },
        surface: {
          light: '#FAFAFF', // Page background
          card: '#FFFFFF', // Card background (light)
          darkBg: '#12141C', // Dark Mode page background
          darkCard: '#1E212B', // Dark Mode card background
          textDark: '#30343F', // Standard dark text
          borderLight: 'rgba(39, 52, 105, 0.1)',
          borderDark: 'rgba(255, 255, 255, 0.08)',
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      borderRadius: {
        'lg': '12px',
        'xl': '12px',
        '2xl': '16px',
      },
      boxShadow: {
        'sm-premium': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        'md-premium': '0 4px 12px 0 rgba(39, 52, 105, 0.03), 0 1px 3px 0 rgba(39, 52, 105, 0.02)',
        'lg-premium': '0 10px 25px -5px rgba(39, 52, 105, 0.05), 0 8px 10px -6px rgba(39, 52, 105, 0.05)',
      }
    },
  },
  plugins: [],
}
