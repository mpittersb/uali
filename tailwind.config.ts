import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}', './components/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        ink: 'rgb(var(--ink) / <alpha-value>)',
        'ink-soft': 'rgb(var(--ink-soft) / <alpha-value>)',
        paper: 'rgb(var(--paper) / <alpha-value>)',
        'paper-warm': 'rgb(var(--paper-warm) / <alpha-value>)',
        jade: 'rgb(var(--jade) / <alpha-value>)',
        amber: 'rgb(var(--amber) / <alpha-value>)',
        slate: 'rgb(var(--slate) / <alpha-value>)',
        clinical: 'rgb(var(--clinical) / <alpha-value>)',
        sky: 'rgb(var(--sky) / <alpha-value>)',
        online: 'rgb(var(--online) / <alpha-value>)',
      },
      fontFamily: {
        display: ['var(--font-bricolage)'],
        sans: ['var(--font-figtree)'],
        mono: ['var(--font-jetbrains)'],
      },
      fontSize: {
        // Display (Bricolage Grotesque): titulares, peso alto, tracking ajustado.
        'display-2xl': [
          'clamp(2.75rem, 2rem + 3vw, 4.5rem)',
          { lineHeight: '1.05', letterSpacing: '-0.02em', fontWeight: '800' },
        ],
        'display-xl': ['3rem', { lineHeight: '1.1', letterSpacing: '-0.02em', fontWeight: '700' }],
        'display-lg': [
          '2.25rem',
          { lineHeight: '1.15', letterSpacing: '-0.015em', fontWeight: '700' },
        ],
        'display-md': [
          '1.75rem',
          { lineHeight: '1.2', letterSpacing: '-0.01em', fontWeight: '700' },
        ],
        'display-sm': [
          '1.375rem',
          { lineHeight: '1.25', letterSpacing: '-0.01em', fontWeight: '600' },
        ],
        'display-xs': ['1.125rem', { lineHeight: '1.3', letterSpacing: '0em', fontWeight: '600' }],
        // Cuerpo (Figtree).
        'body-lg': ['1.25rem', { lineHeight: '1.6', letterSpacing: '0em', fontWeight: '400' }],
        'body-md': ['1rem', { lineHeight: '1.6', letterSpacing: '0em', fontWeight: '400' }],
        'body-sm': ['0.875rem', { lineHeight: '1.5', letterSpacing: '0em', fontWeight: '400' }],
        'body-xs': ['0.75rem', { lineHeight: '1.5', letterSpacing: '0.01em', fontWeight: '500' }],
        // Utilidad/mono (JetBrains Mono): horas, etiquetas de dato.
        'mono-md': ['0.8125rem', { lineHeight: '1.4', letterSpacing: '0em', fontWeight: '500' }],
        'mono-sm': ['0.6875rem', { lineHeight: '1.4', letterSpacing: '0.02em', fontWeight: '500' }],
        'mono-xs': ['0.625rem', { lineHeight: '1.4', letterSpacing: '0.02em', fontWeight: '500' }],
      },
    },
  },
  plugins: [],
};

export default config;
