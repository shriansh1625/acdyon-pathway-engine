import type { Config } from 'tailwindcss';
import tailwindcssAnimate from 'tailwindcss-animate';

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
        foreground: 'hsl(var(--text-primary))',
        surface: {
          DEFAULT: 'hsl(var(--surface))',
          hover: 'hsl(var(--surface-hover))',
          dark: 'hsl(var(--surface-dark))',
          'dark-hover': 'hsl(var(--surface-dark-hover))',
        },
        border: {
          DEFAULT: 'hsl(var(--border))',
          hover: 'hsl(var(--border-hover))',
          dark: 'hsl(var(--border-dark))',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          hover: 'hsl(var(--primary-hover))',
          foreground: 'hsl(var(--text-on-dark))',
          muted: 'hsl(var(--primary-muted))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--text-on-dark))',
          muted: 'hsl(var(--accent-muted))',
        },
        success: 'hsl(var(--success))',
        warning: 'hsl(var(--warning))',
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--text-on-dark))',
        },
        muted: {
          DEFAULT: 'hsl(var(--text-muted))',
          foreground: 'hsl(var(--text-secondary))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--text-secondary))',
          foreground: 'hsl(var(--text-primary))',
        },
        card: {
          DEFAULT: 'hsl(var(--surface))',
          foreground: 'hsl(var(--text-primary))',
        },
        input: 'hsl(var(--border))',
        ring: 'hsl(var(--primary))',
        ink: {
          DEFAULT: 'hsl(var(--text-primary))',
          muted: 'hsl(var(--text-secondary))',
          faint: 'hsl(var(--text-muted))',
        },
      },
      fontFamily: {
        sans: ['var(--font-geist-sans)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-fraunces)', 'Georgia', 'serif'],
        mono: ['var(--font-geist-mono)', 'monospace'],
      },
      borderRadius: {
        lg: '10px',
        xl: '16px',
        '2xl': '20px',
      },
      maxWidth: {
        page: '1120px',
      },
      boxShadow: {
        paper: '0 1px 2px hsl(24 10% 12% / 0.04), 0 8px 24px hsl(24 10% 12% / 0.06)',
        lift: '0 16px 48px hsl(24 10% 12% / 0.1)',
      },
      keyframes: {
        'pulse-subtle': {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.05)' },
        },
      },
      animation: {
        'pulse-subtle': 'pulse-subtle 2s ease-in-out infinite',
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;
