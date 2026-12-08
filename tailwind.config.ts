import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "white-bg": "#f8f8f8",
      },
      animation: {
        height: "height 1s ease-in-out",
        width: "width 1s ease-in-out",
        marquee: "marquee 40s linear infinite",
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
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
