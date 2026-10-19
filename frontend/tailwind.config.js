/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'page-bg': '#FFF9F2',
        'main-text': '#282521',
        'brand-primary': {
          DEFAULT: '#E85D3F',
          hover: '#D44C2F',
          light: '#FDF0ED',
        },
        'brand-secondary': {
          DEFAULT: '#2E6048',
          hover: '#244D3A',
          light: '#EDF5F1',
        },
        'brand-accent': {
          DEFAULT: '#F5C85B',
          hover: '#E5B84A',
          light: '#FEF9EC',
        },
        'card-surface': '#FFFFFF',
        'border-muted': '#E9E0D7',
        'state-error': '#B91C1C',
        'state-success': '#15803D',
      },
      fontFamily: {
        bangla: ['"Hind Siliguri"', '"Noto Sans Bengali"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'warm-sm': '0 1px 3px rgba(40, 37, 33, 0.05), 0 1px 2px rgba(40, 37, 33, 0.03)',
        'warm': '0 4px 12px rgba(40, 37, 33, 0.08), 0 2px 4px rgba(40, 37, 33, 0.04)',
        'warm-lg': '0 12px 24px rgba(40, 37, 33, 0.12), 0 4px 8px rgba(40, 37, 33, 0.06)',
      },
      borderRadius: {
        'warm': '1rem',
      }
    },
  },
  plugins: [],
}
