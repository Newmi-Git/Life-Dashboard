/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Muted sage green — the app accent
        sage: {
          50: '#f2f6f3',
          100: '#e3ece6',
          200: '#c7d8cc',
          300: '#a3bfaa',
          400: '#7ba388',
          500: '#5d8a6c',
          600: '#48775a',
          700: '#3b6249',
          800: '#324e3c',
          900: '#2b4234',
        },
        // Muted red — danger / overspend / high priority
        rust: {
          50: '#faf1f1',
          100: '#f3e0e1',
          300: '#d99a9d',
          500: '#bd6a6e',
          600: '#b35257',
          700: '#9d474c',
        },
        // Muted amber — medium priority / warnings
        honey: {
          50: '#faf5ea',
          100: '#f4ead2',
          300: '#dcb87a',
          500: '#caa25b',
          600: '#b98a3c',
          700: '#9e7333',
        },
        // Light mode surfaces (warm off-white / charcoal ink)
        surface: '#f6f5f2',
        card: '#ffffff',
        field: '#ffffff',
        hover: '#f0efeb',
        line: '#e8e7e3',
        ink: '#26272b',
        // Dark mode surfaces (charcoal)
        'surface-dark': '#17181b',
        'card-dark': '#1f2124',
        'field-dark': '#1b1d20',
        'hover-dark': '#26282c',
        'line-dark': '#2c2f33',
        'ink-dark': '#e8e6e1',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(20, 22, 24, 0.04), 0 4px 14px rgba(20, 22, 24, 0.05)',
        'card-hover': '0 2px 4px rgba(20, 22, 24, 0.05), 0 10px 24px rgba(20, 22, 24, 0.09)',
        sheet: '0 -8px 40px rgba(20, 22, 24, 0.22)',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(4px)' },
          to: { opacity: '1', transform: 'none' },
        },
        'overlay-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'sheet-in': {
          from: { transform: 'translateY(100%)' },
          to: { transform: 'translateY(0)' },
        },
        'scale-in': {
          from: { opacity: '0', transform: 'scale(0.96)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.22s ease-out',
        'overlay-in': 'overlay-in 0.18s ease-out',
        'sheet-in': 'sheet-in 0.26s cubic-bezier(0.22, 1, 0.36, 1)',
        'scale-in': 'scale-in 0.18s ease-out',
      },
    },
  },
  plugins: [],
};
