/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{ts,tsx,js,jsx}"
  ],
  theme: {
    extend: {
      colors: {
        // Neutral palette (from doc)
        neutral: {
          25:  '#FDFDFD',
          50:  '#FAFAFA',
          100: '#F5F5F5',
          200: '#E9EAEB',
          300: '#D5D7DA',
          400: '#A4A7AE',
          500: '#717680',
          600: '#535862',
          700: '#414651',
          800: '#252B37',
          900: '#181D27',
          950: '#0A0D12'
        },
        // Primary
        primary: {
          100: '#F6F9FE',
          200: '#D2E3FF',
          500: '#1C65DA'
        },
        // Accent (status)
        accent: {
          red: '#D9206E',
          green: '#079455',
          yellow: '#FDB022'
        },
        // Base
        white: '#FFFFFF',
        black: '#000000'
      },
      // Font family - Quicksand as main
      fontFamily: {
        sans: ['"Quicksand"', 'Inter', 'ui-sans-serif', 'system-ui']
      },
      // Custom font sizes derived from doc (size / lineHeight)
      fontSize: {
        'display-3xl': ['3.75rem', { lineHeight: '4.5rem' }], // 60px / 72px
        'display-2xl': ['3rem',     { lineHeight: '3.75rem', letterSpacing: '-0.02em' }], // 48px / 60px
        'display-xl':  ['2.5rem',   { lineHeight: '3rem',    letterSpacing: '-0.02em' }], // 40px / 48px
        'display-lg':  ['2.25rem',  { lineHeight: '2.75rem', letterSpacing: '-0.02em' }], // 36px / 44px
        'display-md':  ['2rem',     { lineHeight: '2.5rem' }], // 32px / 40px
        'display-sm':  ['1.75rem',  { lineHeight: '2.375rem' }], // 28px / 38px
        'display-xs':  ['1.5rem',   { lineHeight: '2.25rem' }], // 24px / 36px

        'text-xl': ['1.25rem', { lineHeight: '2.125rem' }], // 20px / 34px (doc lists 34px line height)
        'text-lg': ['1.125rem', { lineHeight: '2rem' }], // 18px / 32px
        'text-md': ['1rem', { lineHeight: '1.875rem' }], // 16px / 30px
        'text-sm': ['0.875rem', { lineHeight: '1.75rem' }], // 14px / 28px
        'text-xs': ['0.75rem', { lineHeight: '1.5rem' }] // 12px / 24px
      },
      // Border radius mapping (doc values)
      borderRadius: {
        none: '0px',
        'xxs': '2px',
        'xs': '4px',
        'sm': '6px',
        'md': '8px',
        'lg': '10px',
        'xl': '12px',
        '2xl': '16px',
        '3xl': '20px',
        '4xl': '24px',
        'full': '9999px'
      },
      // Spacing tokens (doc values)
      spacing: {
        'none': '0px',
        'xxs': '2px',
        'xs': '4px',
        'sm': '6px',
        'md': '8px',
        'lg': '12px',
        'xl': '16px',
        '2xl': '20px',
        '3xl': '24px',
        '4xl': '32px',
        '5xl': '40px',
        '6xl': '48px',
        '7xl': '64px',
        '8xl': '80px',
        '9xl': '96px',
        '10xl': '128px',
        '11xl': '140px'
      },
      boxShadow: {
        card: '0 6px 18px rgba(10,10,15,0.06)',
        sm: '0 2px 6px rgba(10,10,15,0.04)'
      }
    }
  },
  plugins: []
};
