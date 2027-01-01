import type { Config } from 'tailwindcss'
import animate from 'tailwindcss-animate'

const config: Config = {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx,js,jsx}', '!./src/compat/**'],
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: { '2xl': '1400px' },
    },
    extend: {
      fontFamily: {
        persian: ['Anjoman', 'system-ui', 'sans-serif'],
        /* Drawn Bold/Black cuts for titles and big numerals. */
        display: ['Anjoman-bold', 'Anjoman', 'system-ui', 'sans-serif'],
        /* English being learned: headwords and book titles. */
        latin: ['Gabarito', 'Anjoman', 'system-ui', 'sans-serif'],
      },
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        success: {
          DEFAULT: 'hsl(var(--success))',
          foreground: 'hsl(var(--success-foreground))',
        },
        warning: {
          DEFAULT: 'hsl(var(--warning))',
          foreground: 'hsl(var(--warning-foreground))',
        },
        chart: {
          1: 'hsl(var(--chart-1))',
          2: 'hsl(var(--chart-2))',
          3: 'hsl(var(--chart-3))',
          4: 'hsl(var(--chart-4))',
          5: 'hsl(var(--chart-5))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        /* The always-dark navy frame: sidebar, dashboard hero, landing hero. */
        ink: {
          DEFAULT: 'hsl(var(--ink) / <alpha-value>)',
          raised: 'hsl(var(--ink-raised) / <alpha-value>)',
          line: 'hsl(var(--ink-line) / <alpha-value>)',
          foreground: 'hsl(var(--ink-fg) / <alpha-value>)',
          muted: 'hsl(var(--ink-muted) / <alpha-value>)',
        },
        /* Accents beside the gold — see the token comment in index.css. */
        azure: 'hsl(var(--brand-azure))',
        mint: 'hsl(var(--brand-mint))',
        coral: 'hsl(var(--brand-coral))',
        /* The solid action on light surfaces: ink, or gold in the dark theme. */
        action: {
          DEFAULT: 'hsl(var(--action) / <alpha-value>)',
          foreground: 'hsl(var(--action-foreground) / <alpha-value>)',
        },
        /* Coloured stages behind covers, numbers and word cards. */
        tint: {
          gold: 'hsl(var(--tint-gold))',
          azure: 'hsl(var(--tint-azure))',
          mint: 'hsl(var(--tint-mint))',
          coral: 'hsl(var(--tint-coral))',
        },
        brain: {
          DEFAULT: 'hsl(var(--brand-brain))',
          line: 'hsl(var(--brand-brain-line))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      keyframes: {
        'accordion-down': { from: { height: '0' }, to: { height: 'var(--radix-accordion-content-height)' } },
        'accordion-up': { from: { height: 'var(--radix-accordion-content-height)' }, to: { height: '0' } },
        'fade-in': { from: { opacity: '0', transform: 'translateY(4px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        'fade-up': { from: { opacity: '0', transform: 'translateY(10px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        'flip': { '0%, 100%': { transform: 'rotateY(0deg)' }, '50%': { transform: 'rotateY(90deg)' } },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        'fade-in': 'fade-in 0.3s ease-out',
        'fade-up': 'fade-up 0.4s cubic-bezier(0.16, 1, 0.3, 1) both',
        'flip': 'flip 0.4s ease-in-out',
      },
    },
  },
  plugins: [animate],
}

export default config
