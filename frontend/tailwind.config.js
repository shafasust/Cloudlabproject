/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        nova: {
          bg: '#0F172A',
          'bg-light': '#1E293B',
          surface: '#1E293B',
          'surface-light': '#334155',
          card: 'rgba(30, 41, 59, 0.7)',
          border: 'rgba(148, 163, 184, 0.15)',
          'border-light': 'rgba(148, 163, 184, 0.25)',
          purple: '#7C3AED',
          'purple-hover': '#6D28D9',
          'purple-light': 'rgba(124, 58, 237, 0.15)',
          cyan: '#06B6D4',
          'cyan-hover': '#0891B2',
          'cyan-light': 'rgba(6, 182, 212, 0.15)',
          text: '#F1F5F9',
          'text-secondary': '#94A3B8',
          'text-muted': '#64748B',
          green: '#22C55E',
          'green-bg': 'rgba(34, 197, 94, 0.12)',
          red: '#EF4444',
          'red-bg': 'rgba(239, 68, 68, 0.12)',
          yellow: '#F59E0B',
          'yellow-bg': 'rgba(245, 158, 11, 0.12)',
          'row-hover': 'rgba(124, 58, 237, 0.06)',
          'row-selected': 'rgba(124, 58, 237, 0.12)',
        },
      },
      fontFamily: {
        nova: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      fontSize: {
        'nova-xs': ['11px', '16px'],
        'nova-sm': ['12px', '16px'],
        'nova-base': ['14px', '22px'],
        'nova-lg': ['16px', '24px'],
        'nova-xl': ['18px', '24px'],
        'nova-2xl': ['20px', '28px'],
        'nova-3xl': ['24px', '30px'],
      },
    },
  },
  plugins: [],
};
