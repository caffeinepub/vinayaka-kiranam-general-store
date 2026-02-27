/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        saffron: {
          50:  'oklch(0.97 0.04 60)',
          100: 'oklch(0.93 0.07 60)',
          200: 'oklch(0.87 0.10 60)',
          300: 'oklch(0.82 0.13 60)',
          400: 'oklch(0.77 0.16 60)',
          500: 'oklch(0.72 0.18 60)',
          600: 'oklch(0.65 0.18 60)',
          700: 'oklch(0.56 0.16 60)',
          800: 'oklch(0.46 0.13 60)',
          900: 'oklch(0.36 0.10 60)',
          DEFAULT: 'oklch(0.72 0.18 60)',
        },
        'deep-green': {
          50:  'oklch(0.95 0.03 155)',
          100: 'oklch(0.88 0.05 155)',
          200: 'oklch(0.76 0.08 155)',
          300: 'oklch(0.62 0.09 155)',
          400: 'oklch(0.50 0.10 155)',
          500: 'oklch(0.40 0.10 155)',
          600: 'oklch(0.32 0.10 155)',
          700: 'oklch(0.26 0.09 155)',
          800: 'oklch(0.20 0.07 155)',
          900: 'oklch(0.15 0.05 155)',
          DEFAULT: 'oklch(0.32 0.1 155)',
        },
        cream: {
          50:  'oklch(0.99 0.01 90)',
          100: 'oklch(0.97 0.02 90)',
          200: 'oklch(0.93 0.03 90)',
          300: 'oklch(0.89 0.04 90)',
          DEFAULT: 'oklch(0.97 0.02 90)',
        },
        gold: 'oklch(0.78 0.16 75)',
        background: 'oklch(var(--background))',
        foreground: 'oklch(var(--foreground))',
        card: {
          DEFAULT: 'oklch(var(--card))',
          foreground: 'oklch(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'oklch(var(--popover))',
          foreground: 'oklch(var(--popover-foreground))',
        },
        primary: {
          DEFAULT: 'oklch(var(--primary))',
          foreground: 'oklch(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'oklch(var(--secondary))',
          foreground: 'oklch(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'oklch(var(--muted))',
          foreground: 'oklch(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'oklch(var(--accent))',
          foreground: 'oklch(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'oklch(var(--destructive))',
          foreground: 'oklch(var(--destructive-foreground))',
        },
        border: 'oklch(var(--border))',
        input: 'oklch(var(--input))',
        ring: 'oklch(var(--ring))',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['Poppins', 'Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
        xl: 'calc(var(--radius) + 4px)',
        '2xl': 'calc(var(--radius) + 8px)',
      },
      boxShadow: {
        card: '0 2px 8px 0 rgba(0,0,0,0.06)',
        'card-hover': '0 4px 16px 0 rgba(0,0,0,0.10)',
      },
    },
  },
  plugins: [
    require('tailwindcss-animate'),
    require('@tailwindcss/typography'),
  ],
};
