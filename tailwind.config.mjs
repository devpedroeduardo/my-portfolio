import { fontFamily } from 'tailwindcss/defaultTheme';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Archivo Variable"', ...fontFamily.sans],
      },
      // Direção "a luz volta" (docs/design.md).
      colors: {
        noite: '#0e2a3b',
        penumbra: '#1b4557',
        dia: '#dce9ea',
        claro: '#f6fbfb',
        coroa: '#ffe9b8',
        sol: '#ffb21a',
        protuberancia: '#f0532d',
      },
    },
  },
  plugins: [],
};
