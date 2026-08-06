/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      colors: {
        canvas: '#F7F8FD',
        ink: {
          DEFAULT: '#0B0B14',
          muted: '#5B5B72',
          soft: '#8C8CA6',
          faint: '#B4B4C8',
        },
        line: {
          DEFAULT: '#E7E7F2',
          soft: '#F0F0F8',
        },
        brand: {
          50: '#F2EEFF',
          100: '#E6DEFF',
          200: '#CFC0FF',
          300: '#B39BFF',
          400: '#9270FF',
          500: '#7C4DFF',
          600: '#6C3EF4',
          700: '#5A2CD8',
          800: '#4622AA',
          900: '#331A7C',
        },
        teal: {
          50: '#E6FAF7',
          100: '#C7F3ED',
          200: '#96E6DC',
          300: '#5FD3C6',
          400: '#2CB8A9',
          500: '#0D9488',
          600: '#0A7A70',
          700: '#086158',
          800: '#064A43',
          900: '#04332E',
        },
        grow: {
          50: '#E9FAEF',
          100: '#CDF3D9',
          200: '#9DE6B6',
          300: '#65D28C',
          400: '#33B865',
          500: '#16A34A',
          600: '#11853C',
          700: '#0D6A30',
          800: '#0A5125',
          900: '#06381A',
        },
        status: {
          good: '#0CA30C',
          warning: '#FAB219',
          serious: '#EC835A',
          critical: '#D03B3B',
        },
      },
      borderRadius: {
        xl: '14px',
        '2xl': '18px',
        '3xl': '24px',
        '4xl': '32px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(16,16,40,0.04), 0 8px 24px -12px rgba(16,16,40,0.14)',
        lift: '0 2px 4px rgba(16,16,40,0.04), 0 18px 40px -16px rgba(16,16,40,0.22)',
        glow: '0 18px 50px -18px rgba(108,62,244,0.55)',
        inset: 'inset 0 1px 0 rgba(255,255,255,0.65)',
      },
      keyframes: {
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        pulseRing: {
          '0%': { transform: 'scale(0.85)', opacity: '0.7' },
          '100%': { transform: 'scale(1.9)', opacity: '0' },
        },
        drawIn: {
          from: { strokeDashoffset: '1000' },
          to: { strokeDashoffset: '0' },
        },
        marquee: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.6s infinite',
        float: 'float 6s ease-in-out infinite',
        pulseRing: 'pulseRing 2s ease-out infinite',
        marquee: 'marquee 38s linear infinite',
      },
    },
  },
  plugins: [],
}
