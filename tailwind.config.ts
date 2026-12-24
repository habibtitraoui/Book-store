import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#172E28',
          soft: '#2E4A42',
          muted: '#5D726B',
        },
        paper: {
          DEFAULT: '#FAF7F1',
          warm: '#F3EDE2',
          card: '#FFFEFA',
        },
        amber: {
          DEFAULT: '#B86B3A',
          dark: '#965229',
          soft: '#F5E7DA',
        },
        saffron: '#D9A441',
        line: '#E5DDD0',
      },
      fontFamily: {
        sans: ['"IBM Plex Sans Arabic"', 'Tahoma', 'Arial', 'sans-serif'],
        serif: ['Amiri', '"Traditional Arabic"', 'Georgia', 'serif'],
      },
      boxShadow: {
        book: '0 18px 36px -14px rgba(23,46,40,0.28), 0 4px 10px -4px rgba(23,46,40,0.12)',
        soft: '0 8px 24px -12px rgba(23,46,40,0.16)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s ease-out both',
      },
    },
  },
  plugins: [],
};

export default config;
