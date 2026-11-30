import type { Config } from "tailwindcss";

// Club colours are CSS variables (set per club in app/[club]/layout.tsx), so every
// `bg-club`, `text-club-light`, `to-club-gold` utility re-skins automatically.
const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        club: {
          DEFAULT: "rgb(var(--club) / <alpha-value>)",
          light: "rgb(var(--club-light) / <alpha-value>)",
          secondary: "rgb(var(--club-secondary) / <alpha-value>)",
          gold: "rgb(var(--club-accent) / <alpha-value>)",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-bebas)", "Impact", "sans-serif"],
      },
      boxShadow: { glow: "0 0 40px -8px var(--glow, rgb(var(--club) / 0.6))" },
      keyframes: { shimmer: { "100%": { transform: "translateX(100%)" } } },
      animation: { shimmer: "shimmer 1.6s infinite" },
    },
  },
  plugins: [],
};
export default config;
