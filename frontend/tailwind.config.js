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
        'brand-primary': '#E85D3F',
        'brand-secondary': '#2E6048',
        'brand-accent': '#F5C85B',
        'card-surface': '#FFFFFF',
        'border-muted': '#E9E0D7',
      },
      fontFamily: {
        bangla: ['"Hind Siliguri"', '"Noto Sans Bengali"', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
