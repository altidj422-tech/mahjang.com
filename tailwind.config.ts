import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#0e1116",
          soft: "#161a22",
          card: "#1c2230",
          line: "#2a3142",
        },
        brand: {
          DEFAULT: "#d4a04a",
          glow: "#f1c876",
          dark: "#8d6a2c",
        },
        jade: {
          DEFAULT: "#2f7d5c",
          light: "#46a87f",
        },
        ruby: {
          DEFAULT: "#b53942",
          light: "#e0606b",
        },
      },
      fontFamily: {
        display: ['"Cinzel"', "serif"],
        sans: ["ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        tile: "0 1px 0 rgba(0,0,0,0.15), inset 0 1px 0 rgba(255,255,255,0.4), inset 0 -2px 0 rgba(0,0,0,0.15)",
        tileDark: "0 1px 0 rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1), inset 0 -2px 0 rgba(0,0,0,0.4)",
      },
      keyframes: {
        pop: {
          "0%": { transform: "scale(1)" },
          "50%": { transform: "scale(0.85)", filter: "brightness(1.4)" },
          "100%": { transform: "scale(0)" },
        },
        pulse2: {
          "0%,100%": { boxShadow: "0 0 0 0 rgba(212,160,74,0.7)" },
          "50%": { boxShadow: "0 0 0 6px rgba(212,160,74,0)" },
        },
      },
      animation: {
        pop: "pop 250ms ease-in forwards",
        pulse2: "pulse2 1.6s ease-out infinite",
      },
    },
  },
  plugins: [],
};
export default config;
