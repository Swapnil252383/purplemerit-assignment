/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      colors: {
        ink: { DEFAULT: '#18181B', soft: '#27272A' },
        muted: '#71717A',
        line: '#E4E4E7',
        field: '#F4F4F5',
        chip: '#F1F0EE',
        brand: '#5B2EFF',
        danger: '#DC2626',
      },
      boxShadow: {
        card: '0 1px 2px rgba(16,24,40,.04), 0 8px 24px rgba(16,24,40,.08)',
        pop: '0 12px 32px rgba(16,24,40,.14)',
      },
      keyframes: {
        fade: { from: { opacity: 0 }, to: { opacity: 1 } },
        rise: { from: { opacity: 0, transform: 'translateY(8px) scale(.98)' }, to: { opacity: 1, transform: 'none' } },
        slide: { from: { transform: 'translateX(100%)' }, to: { transform: 'none' } },
        toast: { from: { opacity: 0, transform: 'translate(-50%, 12px)' }, to: { opacity: 1, transform: 'translate(-50%,0)' } },
      },
      animation: {
        fade: 'fade .2s ease-out',
        rise: 'rise .25s ease-out',
        slide: 'slide .28s cubic-bezier(.2,.8,.2,1)',
        toast: 'toast .25s ease-out',
      },
    },
  },
  plugins: [],
}
