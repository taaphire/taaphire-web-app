import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Brand colors from guide
        teal: {
          50: '#CCFBF1',
          100: '#99F6E4',
          200: '#5EEAD4',
          300: '#2DD4BF',
          400: '#14B8A6',
          500: '#0D9488', // Primary
          600: '#0F766E', // Dark Teal
          700: '#0D5F5A',
          800: '#0A4D4A',
          900: '#083F3D',
          950: '#052B2A',
        },
        orange: {
          500: '#F97316', // Vibrant Orange
          600: '#EA580C',
          700: '#C2410C',
        },
        amber: {
          400: '#FBBF24', // Amber Gold
        },
        navy: {
          900: '#111827', // Dark Navy
          950: '#0B0F19', // Darker Navy
        },
        gray: {
          700: '#374151',
          800: '#1F2937',
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      borderRadius: {
        '4': '4px',
        '8': '8px',
        '12': '12px',
        '16': '16px',
      },
    },
  },
  plugins: [],
};

export default config;