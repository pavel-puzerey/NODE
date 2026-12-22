/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        mono:     ['JetBrains Mono', 'monospace'],
        tactical: ['Rajdhani', 'sans-serif'],
      },
      colors: {
        /* ── Brand ─────────────────────────────────────────────────────── */
        accent: {
          DEFAULT: '#d97706',
          light:   '#fbbf24',
          dim:     '#78350f',
          glow:    'rgba(217,119,6,0.15)',
        },

        /* ── Warm neutral surface scale (replaces cool slate) ────────────
           Use these instead of slate-* when you want warmth.             */
        surface: {
          900: '#0a0a0a',   /* page bg — tungsten      */
          800: '#111110',   /* card bg                 */
          700: '#1a1916',   /* elevated card / popover */
          600: '#222018',   /* input bg                */
          500: '#2a2520',   /* border                  */
          400: '#3a3228',   /* hover border            */
        },

        /* ── Remap slate → warm surface tones ───────────────────────────
           Every bg-slate-*, border-slate-*, text-slate-* in existing
           components automatically gets the warm theme.                  */
        slate: {
          950: '#0a0a0a',
          900: '#111110',
          800: '#1a1916',
          700: '#2a2520',
          600: '#6b5a48',   /* raised — legible muted text on dark bg */
          500: '#8a7a6a',   /* raised — legible secondary text        */
          400: '#a89880',   /* raised — mid emphasis                  */
          300: '#C9A84C',
          200: '#d4b870',
          100: '#e8d4a0',
          50:  '#f5edda',
        },

        /* ── shadcn semantic tokens ──────────────────────────────────────
           bg-card, border, etc. used by ui/card.tsx and other shadcn     */
        card:             'hsl(var(--card))',
        'card-foreground':'hsl(var(--card-foreground))',
        border:           'hsl(var(--border))',
        input:            'hsl(var(--input))',
        ring:             'hsl(var(--ring))',
        background:       'hsl(var(--background))',
        foreground:       'hsl(var(--foreground))',
        primary: {
          DEFAULT:    'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT:    'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT:    'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        destructive: {
          DEFAULT:    'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        popover: {
          DEFAULT:    'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
      },

      boxShadow: {
        'amber-glow':  '0 0 0 1px rgba(217,119,6,0.15), 0 0 20px 0 rgba(217,119,6,0.07)',
        'amber-focus': '0 0 0 2px rgba(180,134,58,0.4)',
      },

      /* ── Ring color — kills shadcn's default blue focus ring ─────────── */
      ringColor: {
        DEFAULT: 'rgba(180,134,58,0.5)',
      },
      ringOffsetColor: {
        DEFAULT: '#0a0a0a',
      },
    },
  },
  plugins: [],
}
