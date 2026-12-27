import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#D73B3A", // Scarlet Rush
        crimson: "#B02A26", // Wordmark Crimson
        bg: "#FFF8EE", // Floral White
        surface: "#F6EDE0", // Warm Studio Cream
        espresso: "#2D1815", // Deep Refined Espresso
        ink: "#522C28", // Brand Deck Espresso
        muted: "#7D5F59", // Warm Muted Copy
        line: "rgba(82, 44, 40, 0.12)",
        accent: {
          rose: "#E1366C", // Himalayan Pink Salt
          yellow: "#FAC537", // Cheddar Cheese
          orange: "#F79E1B",
          green: "#3CA837", // Raw Makhana
          lime: "#84CC16",
          wine: "#8B1E3F", // Cream & Onion
        },
      },
      fontFamily: {
        display: ["var(--font-lilita)", "'Lilita One'", "cursive", "sans-serif"],
        sans: ["var(--font-manrope)", "'Manrope'", "-apple-system", "BlinkMacSystemFont", "'Segoe UI'", "Roboto", "sans-serif"],
      },
      boxShadow: {
        studio: "0 30px 70px -20px rgba(45, 24, 21, 0.18)",
        "card-soft": "0 18px 45px -18px rgba(45, 24, 21, 0.12)",
      },
    },
  },
  plugins: [],
};

export default config;
