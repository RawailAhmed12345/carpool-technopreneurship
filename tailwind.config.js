/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#6ee7b7',
          400: '#34d399',
          500: '#10b981',
          600: '#059669',
          700: '#047857',
          800: '#065f46',
          900: '#064e3b',
        },
        secondary: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
        },
        slate: {
          850: '#172033',
          950: '#0c1222',
        },
      },
      fontFamily: {
        sans: ['var(--font-geist)', 'Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'pk-stripes':
          'linear-gradient(180deg, rgba(14,122,78,0.08) 0%, transparent 40%), linear-gradient(90deg, #f0fdf4 0%, #fff 50%, #fff7ed 100%)',
      },
      boxShadow: {
        soft: '0 4px 24px -4px rgba(6, 78, 59, 0.12), 0 8px 16px -8px rgba(15, 23, 42, 0.08)',
      },
    },
  },
  plugins: [],
}
