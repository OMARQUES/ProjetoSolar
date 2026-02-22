import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/client/**/*.{vue,ts}'],
  theme: {
    extend: {
      colors: {
        background: 'hsl(var(--background) / <alpha-value>)',
        foreground: 'hsl(var(--foreground) / <alpha-value>)',
        card: 'hsl(var(--card) / <alpha-value>)',
        'card-foreground': 'hsl(var(--card-foreground) / <alpha-value>)',
        primary: 'hsl(var(--primary) / <alpha-value>)',
        'primary-foreground': 'hsl(var(--primary-foreground) / <alpha-value>)',
        secondary: 'hsl(var(--secondary) / <alpha-value>)',
        'secondary-foreground': 'hsl(var(--secondary-foreground) / <alpha-value>)',
        muted: 'hsl(var(--muted) / <alpha-value>)',
        'muted-foreground': 'hsl(var(--muted-foreground) / <alpha-value>)',
        border: 'hsl(var(--border) / <alpha-value>)',
        input: 'hsl(var(--input) / <alpha-value>)',
        ring: 'hsl(var(--ring) / <alpha-value>)',
        warning: 'hsl(var(--warning) / <alpha-value>)',
        destructive: 'hsl(var(--destructive) / <alpha-value>)',
        'destructive-foreground': 'hsl(var(--destructive-foreground) / <alpha-value>)',
        success: 'hsl(var(--success) / <alpha-value>)',
        ink: {
          50: '#f4f6f8',
          100: '#e8edf2',
          400: '#7f91a7',
          600: '#435364',
          800: '#233342',
          900: '#15212d'
        },
        accent: {
          400: '#15c889',
          500: '#0fad74',
          700: '#0a6a49'
        },
        warning: {
          500: '#d97706'
        },
        danger: {
          500: '#dc2626'
        }
      },
      boxShadow: {
        card: '0 14px 35px -24px rgba(21,33,45,0.25)',
        xs: '0 1px 2px rgba(15, 23, 42, 0.06)'
      },
      borderRadius: {
        xl: '1rem',
        lg: '0.75rem',
        md: '0.5rem'
      }
    }
  },
  plugins: []
};

export default config;
