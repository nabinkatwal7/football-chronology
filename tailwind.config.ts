import type { Config } from "tailwindcss";

// Club-branded palette: crimson + white on deep ink. Change `club` to rebrand.
const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        club: { DEFAULT: "#d4202f", light: "#ff4655", dark: "#8e0f1b", gold: "#f5c451" },
        ink: { 950: "#07070b", 900: "#0c0c14", 800: "#14141f", 700: "#1d1d2c" },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-bebas)", "Impact", "sans-serif"],
      },
      boxShadow: { glow: "0 0 40px -8px var(--glow, rgba(212,32,47,.6))" },
      keyframes: {
        shimmer: { "100%": { transform: "translateX(100%)" } },
      },
      animation: { shimmer: "shimmer 1.6s infinite" },
    },
  },
  plugins: [],
};
export default config;
