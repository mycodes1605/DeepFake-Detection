import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#070F24',
          900: '#0B1733',
          800: '#12244A',
          700: '#1C3466',
        },
        copper: {
          300: '#F0B48A',
          400: '#E8935A',
          500: '#D9792F',
        },
        cream: {
          100: '#F6E9DC',
        },
        slate: {
          300: '#A9B4CC',
        },
        success: '#4FB286',
        danger:  '#E5584F',
      },
      fontFamily: {
        heading: ['"Playfair Display"', 'serif'],
        body:    ['Inter', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      backgroundImage: {
        'copper-gradient': 'linear-gradient(135deg, #B85F22 0%, #F0B48A 100%)',
        'copper-gradient-btn': 'linear-gradient(135deg, #B85F22 0%, #E8935A 60%, #F0B48A 100%)',
        'radial-copper-glow':
          'radial-gradient(ellipse at top left, rgba(217,121,47,0.12) 0%, transparent 60%), radial-gradient(ellipse at bottom right, rgba(217,121,47,0.08) 0%, transparent 60%)',
      },
      boxShadow: {
        'copper-glow': '0 0 20px rgba(217,121,47,0.35)',
        'copper-glow-sm': '0 0 10px rgba(217,121,47,0.25)',
        card: '0 4px 24px rgba(7,15,36,0.6)',
      },
      keyframes: {
        'scan-line': {
          '0%':   { top: '0%',   opacity: '1' },
          '100%': { top: '100%', opacity: '0.4' },
        },
        'fade-up': {
          '0%':   { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulse: {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0.4' },
        },
      },
      animation: {
        'scan-line': 'scan-line 2.4s ease-in-out infinite alternate',
        'fade-up':   'fade-up 0.7s ease both',
        pulse:       'pulse 2s cubic-bezier(0.4,0,0.6,1) infinite',
      },
    },
  },
  plugins: [],
}

export default config
