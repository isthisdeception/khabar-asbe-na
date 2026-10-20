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
        'main-text': '#1D2520',       // Rich dark charcoal ink matching DevTree
        'main-text-muted': '#48544D', // Clear readable muted text matching DevTree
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
        'border-muted': '#E8DFD5',
        'state-error': '#B91C1C',
        'state-success': '#15803D',
      },
      fontFamily: {
        bangla: ['"Hind Siliguri"', '"Noto Sans Bengali"', '"Nirmala UI"', '"Vrinda"', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        // High-legibility Bengali typography scale matching DevTree (devtree.online)
        '2xs': ['0.8125rem', { lineHeight: '1.5', letterSpacing: '0.01em' }], // 13px (chips, compact tags)
        'xs': ['0.875rem', { lineHeight: '1.6', letterSpacing: '0.01em' }],   // 14px (was 12px)
        'sm': ['1rem', { lineHeight: '1.65', letterSpacing: '0.01em' }],      // 16px (was 14px)
        'base': ['1.0625rem', { lineHeight: '1.75', letterSpacing: '0.01em' }], // 17px (was 16px)
        'lg': ['1.25rem', { lineHeight: '1.6' }],                              // 20px (was 18px)
        'xl': ['1.5rem', { lineHeight: '1.45' }],                             // 24px (was 20px)
        '2xl': ['1.875rem', { lineHeight: '1.35' }],                          // 30px (was 24px)
        '3xl': ['2.25rem', { lineHeight: '1.3' }],                            // 36px (was 30px)
        '4xl': ['2.75rem', { lineHeight: '1.2' }],                            // 44px (was 36px)
        '5xl': ['3.25rem', { lineHeight: '1.15' }],                           // 52px (was 48px)
        '6xl': ['3.75rem', { lineHeight: '1.1' }],                            // 60px
      },
      boxShadow: {
        'warm-sm': '0 1px 3px rgba(29, 37, 32, 0.05), 0 1px 2px rgba(29, 37, 32, 0.03)',
        'warm': '0 4px 12px rgba(29, 37, 32, 0.08), 0 2px 4px rgba(29, 37, 32, 0.04)',
        'warm-lg': '0 12px 24px rgba(29, 37, 32, 0.12), 0 4px 8px rgba(29, 37, 32, 0.06)',
      },
      borderRadius: {
        'warm': '1rem',
      }
    },
  },
  plugins: [],
}
