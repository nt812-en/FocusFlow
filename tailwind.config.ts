/**
 * tailwind.config.ts — FocusFlow calm design system
 *
 * DESIGN FOUNDATION: a warm cream canvas with warm off-black ink, hierarchical
 * rounding, color-block-first elevation, and generous whitespace — extended with
 * matte pastels (sage, muted lavender, warm sand) for a calm, editorial feel.
 *
 * NEURODIVERGENT RATIONALE (color):
 * - `ink` is a WARM OFF-BLACK (#141413), never pure #000. Pure black on pure
 *   white maximizes luminance contrast and reflected blue light, which many
 *   neurodivergent readers experience as glare/eye-strain. A warm off-black on
 *   warm cream keeps WCAG-AA legibility while lowering harshness.
 * - Accent pastels are used as FILLS and STROKES, not as small body text, so
 *   the readable text contrast never depends on a low-contrast pastel.
 * - All colors are exposed as CSS variables (see index.css) so the
 *   light/dark calm themes swap without re-rendering React.
 */
import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class", '[data-theme="dark"]'],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Surfaces & ink (resolved from CSS variables → theme-aware)
        canvas: "rgb(var(--c-canvas) / <alpha-value>)",
        "surface-soft": "rgb(var(--c-surface-soft) / <alpha-value>)",
        "surface-card": "rgb(var(--c-surface-card) / <alpha-value>)",
        "surface-raised": "rgb(var(--c-surface-raised) / <alpha-value>)",
        hairline: "rgb(var(--c-hairline) / <alpha-value>)",
        ink: "rgb(var(--c-ink) / <alpha-value>)",
        body: "rgb(var(--c-body) / <alpha-value>)",
        muted: "rgb(var(--c-muted) / <alpha-value>)",
        "on-accent": "rgb(var(--c-on-accent) / <alpha-value>)",

        // Calm pastel accents
        sage: {
          DEFAULT: "rgb(var(--c-sage) / <alpha-value>)",
          deep: "rgb(var(--c-sage-deep) / <alpha-value>)",
          soft: "rgb(var(--c-sage-soft) / <alpha-value>)",
        },
        lavender: {
          DEFAULT: "rgb(var(--c-lavender) / <alpha-value>)",
          deep: "rgb(var(--c-lavender-deep) / <alpha-value>)",
          soft: "rgb(var(--c-lavender-soft) / <alpha-value>)",
        },
        sand: {
          DEFAULT: "rgb(var(--c-sand) / <alpha-value>)",
          deep: "rgb(var(--c-sand-deep) / <alpha-value>)",
          soft: "rgb(var(--c-sand-soft) / <alpha-value>)",
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', "Georgia", "serif"],
        sans: ['"Inter"', "system-ui", "-apple-system", "sans-serif"],
      },
      borderRadius: {
        xl2: "1.25rem",
        "2xl": "1.5rem",
        "3xl": "2rem",
      },
      spacing: {
        section: "6rem", // 96px section rhythm
      },
      boxShadow: {
        // Shadow-rare philosophy: only soft, low-alpha lifts on interactive cards.
        calm: "0 1px 2px rgb(20 20 19 / 0.04), 0 8px 30px rgb(20 20 19 / 0.06)",
        "calm-lg": "0 2px 4px rgb(20 20 19 / 0.05), 0 18px 48px rgb(20 20 19 / 0.10)",
        glow: "0 0 0 1px rgb(var(--c-sage) / 0.25), 0 0 40px rgb(var(--c-sage) / 0.35)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s cubic-bezier(0.22, 1, 0.36, 1) both",
      },
    },
  },
  plugins: [],
};

export default config;
