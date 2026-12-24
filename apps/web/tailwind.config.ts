import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  // Product/shop gradient classes arrive as data from the API
  // (e.g. "from-pink-300 to-rose-400"), so Tailwind's content scan
  // never sees them. Safelist the gradient stops sellers can pick.
  safelist: [
    {
      pattern:
        /^(from|via|to)-((amber|blue|cyan|emerald|fuchsia|green|indigo|lime|neutral|orange|pink|purple|red|rose|sky|slate|stone|teal|violet|yellow|zinc)-(300|400|500|600|700|800)|black|white)$/,
    },
  ],
  theme: {
    extend: {
      colors: {
        // ToyMarket soft pastel palette (approved Concept 2 v2).
        cream: { DEFAULT: "#fdf6ee", 50: "#fffaf3", 100: "#fdf6ee", 200: "#f7ead9" },
        blush: {
          50: "#fdf0f4",
          100: "#fbe0ea",
          200: "#f6c3d4",
          300: "#efa8bf",
          400: "#e88ca0",
          500: "#e07795",
          600: "#d96c9e",
          700: "#c2517f",
        },
        sage: {
          50: "#eef7f0",
          100: "#d9f0e0",
          200: "#b8e3c8",
          300: "#a8d8b9",
          400: "#7fb894",
          500: "#5da377",
          700: "#3e7d55",
          900: "#2f5d3f",
        },
        plum: {
          300: "#c4aeba",
          400: "#b39aa6",
          500: "#a98a99",
          600: "#7a5c6e",
          700: "#6b5462",
          900: "#5b4a52",
        },
        // Existing brand-* classes map onto blush.
        brand: {
          50: "#fdf0f4",
          100: "#fbe0ea",
          500: "#e88ca0",
          600: "#d96c9e",
          700: "#c2517f",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "var(--font-arabic)", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "var(--font-arabic)", "system-ui", "sans-serif"],
        arabic: ["var(--font-arabic)", "var(--font-body)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 8px 22px rgba(232, 213, 196, 0.45)",
        card: "0 14px 30px rgba(232, 213, 196, 0.4)",
        lift: "0 18px 38px rgba(243, 217, 196, 0.55)",
        nav: "0 18px 40px rgba(217, 184, 198, 0.45)",
        fab: "0 14px 28px rgba(127, 200, 188, 0.55)",
      },
      borderRadius: { "4xl": "2rem" },
    },
  },
  plugins: [],
};

export default config;
