import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#07111f',
          900: '#0b1728',
          800: '#12213a',
          700: '#20355b'
        },
        gold: {
          50: '#fff8eb',
          100: '#fff1d1',
          200: '#ffe2a3',
          300: '#ffd26d',
          400: '#ffb93a',
          500: '#f39f13'
        },
        mint: {
          300: '#89f0c2',
          400: '#4edcab',
          500: '#1cbe85'
        }
      },
      boxShadow: {
        halo: '0 30px 80px -40px rgba(255, 185, 58, 0.55)',
        panel: '0 24px 80px -42px rgba(7, 17, 31, 0.45)'
      },
      backgroundImage: {
        'tinylink-radial': 'radial-gradient(circle at top, rgba(255, 185, 58, 0.18), transparent 45%), radial-gradient(circle at bottom right, rgba(78, 220, 171, 0.16), transparent 34%)'
      },
      fontFamily: {
        display: ['var(--font-display)', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace']
      }
    }
  },
  plugins: []
};

export default config;
