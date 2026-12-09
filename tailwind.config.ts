import type { Config } from "tailwindcss";
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        forest: { 50: "#eef5f0", 100: "#d5e8db", 200: "#a9d0b6", 300: "#7fb393", 400: "#4f8d66", 500: "#2f6b45", 600: "#255a39", 700: "#1d4a2f", 800: "#163a25", 900: "#0f2a1a" },
        gold: { 100: "#f6edd6", 300: "#e3c987", 500: "#b8963e", 600: "#86691f", 700: "#6e5620" },
        ivory: { 50: "#fdfbf6", 100: "#faf6ec", 200: "#f2ebd9" },
        charcoal: { 500: "#454543", 600: "#3a3a38", 700: "#2f2f2d", 800: "#262625", 900: "#1c1c1b" },
      },
      fontSize: {
        xs: ["0.8125rem", { lineHeight: "1.25rem" }],
        sm: ["0.9375rem", { lineHeight: "1.5rem" }],
        base: ["1rem", { lineHeight: "1.7rem" }],
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
} satisfies Config;
