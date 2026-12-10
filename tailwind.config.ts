import type { Config } from "tailwindcss";

const config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: {
          DEFAULT: "#10100E",
          950: "#080807",
          900: "#10100E",
          850: "#171614",
          800: "#1D1B18",
          750: "#24221E",
          700: "#2E2B26",
        },
        basalt: {
          DEFAULT: "#24221E",
          light: "#34312C",
          dark: "#181714",
        },
        sandstone: {
          DEFAULT: "#B99B70",
          light: "#CCB28D",
          dark: "#947851",
        },
        gold: {
          50: "#FBF8F1",
          100: "#F4ECD9",
          200: "#E8D7B2",
          300: "#DBC088",
          400: "#C6A46A",
          500: "#B38E50",
          600: "#94723C",
          700: "#73572C",
          800: "#543F1F",
          900: "#3A2B14",
          DEFAULT: "#C6A46A",
        },
        papyrus: {
          DEFAULT: "#D2C2A0",
          light: "#E4D9C1",
          dark: "#AE9D7A",
        },
        lapis: {
          DEFAULT: "#233A58",
          light: "#2F4E76",
          dark: "#17273C",
        },
        oxidized: {
          DEFAULT: "#6D2922",
          light: "#8A352C",
          dark: "#4F1D18",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "var(--font-arabic)", "Syne", "sans-serif"],
        serif: ["var(--font-display)", "var(--font-arabic)", "Syne", "Georgia", "serif"],
        sans: ["var(--font-inter)", "var(--font-arabic)", "Inter", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        mono: ["var(--font-mono)", "var(--font-arabic)", "JetBrains Mono", "monospace"],
      },
      keyframes: {
        shimmer: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
        "ken-burns": {
          "0%": { transform: "scale(1) translate3d(0, 0, 0)" },
          "100%": { transform: "scale(1.07) translate3d(-0.6%, -0.4%, 0)" },
        },
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        shimmer: "shimmer 2.5s infinite linear",
        "ken-burns": "ken-burns 12s ease-out forwards",
        "fade-in": "fade-in 0.7s ease-out forwards",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;

export default config;
