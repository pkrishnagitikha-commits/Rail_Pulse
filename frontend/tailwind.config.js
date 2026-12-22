/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#040914',
          900: '#071024',
          850: '#0b1730',
          800: '#0f2144',
          700: '#16305e',
          600: '#1e4280',
        },
        electric: {
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#00c2ff',
          600: '#0284c7',
          700: '#1d4ed8',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'Inter', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 28px rgba(0, 194, 255, 0.22)',
        'glow-strong': '0 0 40px rgba(0, 194, 255, 0.38)',
        glass: '0 12px 40px rgba(2, 8, 23, 0.55)',
      },
      backgroundImage: {
        'rail-grid':
          'linear-gradient(rgba(56, 189, 248, 0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(56, 189, 248, 0.06) 1px, transparent 1px)',
      },
      animation: {
        'pulse-slow': 'pulse 3.2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        float: 'float 6s ease-in-out infinite',
        'fade-in-up': 'fadeInUp 0.45s ease-out both',
        'dash-flow': 'dashFlow 28s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        dashFlow: {
          to: { strokeDashoffset: '-1000' },
        },
      },
    },
  },
  plugins: [],
};
