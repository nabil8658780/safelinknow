import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        obsidian: {
          950: '#09090B',
          900: '#0F0F12',
          850: '#151519',
          800: '#1C1C22',
          700: '#27272F',
        },
        amber: {
          450: '#F59E0B',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'var(--font-bengali)', 'Hind Siliguri', 'sans-serif'],
        bengali: ['var(--font-bengali)', 'Hind Siliguri', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;

