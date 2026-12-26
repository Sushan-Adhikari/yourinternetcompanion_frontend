import animate from 'tailwindcss-animate';

/** The original indigo and slate, moved a little towards violet, plus honey for coins and points. */
export default {
  content: ['./index.html', './*.tsx', './{components,views,lib}/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: { sans: ['"Plus Jakarta Sans Variable"', 'system-ui', 'sans-serif'] },
      colors: {
        indigo: { 50: '#f1effe', 100: '#e3dffd', 200: '#c9c1fa', 300: '#a99cf5', 400: '#8b7aee', 500: '#6a55df', 600: '#4a35c8', 700: '#3c2aa6', 800: '#2f2182', 900: '#241a61', 950: '#170f42' },
        slate: { 50: '#f6f5fa', 100: '#ebe9f2', 200: '#dad7e6', 300: '#bfbad0', 400: '#918ba8', 500: '#6a6481', 600: '#4f4965', 700: '#3b364f', 800: '#29253a', 900: '#1c1929', 950: '#12101c' },
        honey: { 50: '#fff7e4', 100: '#ffebc0', 200: '#ffdb8c', 300: '#fcc650', 400: '#f2a516', 500: '#d58a05', 600: '#a96a02', 700: '#7d4e05', 900: '#3d2804' },
      },
    },
  },
  plugins: [animate],
};
