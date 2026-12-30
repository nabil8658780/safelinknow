import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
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

