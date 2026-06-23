import type { Config } from "tailwindcss";

export default {
  darkMode: "class",
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#071a2f",
        electric: "#2563eb",
        mint: "#16c79a",
      },
      boxShadow: {
        soft: "0 18px 60px rgba(18, 60, 105, 0.12)",
        glow: "0 0 40px rgba(37, 99, 235, 0.18)",
      },
      backgroundImage: {
        grid: "linear-gradient(rgba(37,99,235,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(37,99,235,.07) 1px,transparent 1px)",
      },
      animation: {
        float: "float 6s ease-in-out infinite",
      },
      keyframes: {
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-12px)" } },
      },
    },
  },
  plugins: [],
} satisfies Config;
