/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        // Fraunces = soft optical serif, used with restraint for display.
        // Nunito = highly legible friendly sans for everything a learner reads.
        display: ['Fraunces', 'Georgia', 'serif'],
        body: ['Nunito', 'system-ui', 'sans-serif'],
      },
      colors: {
        // "Garden at sunrise" — one hue per role, not a rainbow.
        bloom: {
          coral: '#FF6F5E', // primary / action
          rose: '#FF6F5E', // alias kept so existing classes restyle cleanly
          pink: '#FF8A7A', // soft coral tint
          leaf: '#36A977', // growth / success
          mint: '#36A977', // alias -> leaf
          honey: '#F8B23C', // rewards / XP
          peach: '#F8B23C', // alias -> honey
          sky: '#3FA7D6', // calm accent (reading)
          iris: '#7B6BEA', // reserved for Gujarati
          lav: '#7B6BEA', // alias -> iris
          cream: '#FFF8F2', // warm paper
          ink: '#3E2D4B', // plum charcoal text
        },
      },
      borderRadius: {
        '4xl': '2rem',
      },
      boxShadow: {
        // Soft, tactile "sticker" depth instead of flat material shadows.
        soft: '0 18px 40px -22px rgba(62, 45, 75, 0.45)',
        bed: '0 2px 0 0 rgba(62,45,75,0.06), 0 22px 44px -26px rgba(255,111,94,0.35)',
        pop: '0 6px 0 0 rgba(62,45,75,0.10)',
      },
      keyframes: {
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        sway: {
          '0%,100%': { transform: 'rotate(-4deg)' },
          '50%': { transform: 'rotate(4deg)' },
        },
        grow: {
          '0%': { transform: 'scale(0)', opacity: '0' },
          '60%': { transform: 'scale(1.15)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        pop: {
          '0%': { transform: 'scale(0.85)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      animation: {
        float: 'float 5s ease-in-out infinite',
        sway: 'sway 0.7s ease-in-out',
        wiggle: 'sway 0.7s ease-in-out', // alias kept for existing usages
        grow: 'grow 0.45s cubic-bezier(.34,1.56,.64,1)',
        pop: 'pop 0.3s ease-out',
      },
    },
  },
  plugins: [],
}
