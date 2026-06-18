/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Baloo 2"', 'cursive'],
        body: ['Nunito', 'sans-serif'],
      },
      colors: {
        bloom: {
          pink: '#ff7eb3',
          rose: '#ff65a3',
          peach: '#ffb86c',
          mint: '#7be0ad',
          sky: '#6cc6ff',
          lav: '#b08bff',
          cream: '#fff7f0',
          ink: '#3a2a40',
        },
      },
      boxShadow: {
        soft: '0 10px 30px -10px rgba(255, 101, 163, 0.45)',
        pop: '0 6px 0 0 rgba(0,0,0,0.12)',
      },
      keyframes: {
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        wiggle: {
          '0%,100%': { transform: 'rotate(-3deg)' },
          '50%': { transform: 'rotate(3deg)' },
        },
        pop: {
          '0%': { transform: 'scale(0.8)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      animation: {
        float: 'float 4s ease-in-out infinite',
        wiggle: 'wiggle 0.6s ease-in-out',
        pop: 'pop 0.3s ease-out',
      },
    },
  },
  plugins: [],
}
