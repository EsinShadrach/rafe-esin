import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  // `.container` is defined in globals.css: one fluid width shared by the page,
  // the background grid and the footer, so every column line matches up.
  corePlugins: { container: false },
  theme: {
    extend: {
      colors: {
        "white-bg": "#f8f8f8",
        paper: "#f8f8f8",
        ink: "#0f0f0f",
      },
      spacing: {
        // The grid unit: header cells, buttons and icon squares are all one
        // unit tall, and section gaps are multiples of it.
        unit: "var(--unit)",
        // One column of the background grid, and half of one.
        col: "var(--col)",
        "half-col": "calc(var(--col) / 2)",
      },
      transitionTimingFunction: {
        expo: "cubic-bezier(0.19, 1, 0.22, 1)",
      },
      animation: {
        height: "height 1s ease-in-out",
        width: "width 1s ease-in-out",
      },
      keyframes: {
        height: {
          "0%": { height: "0" },
          "100%": { height: "100%" },
        },
        width: {
          "0%": { width: "0" },
          "100%": { width: "100%" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
