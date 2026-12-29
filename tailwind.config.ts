import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eff9f8",
          100: "#d7f0ed",
          200: "#b4e1dc",
          500: "#13867f",
          600: "#0f6f6a",
          700: "#105955",
          900: "#0c3937"
        },
        star: "#D99A00"
      },
      boxShadow: {
        panel: "0 1px 2px rgba(15, 23, 42, 0.04), 0 8px 28px rgba(15, 23, 42, 0.04)"
      }
    }
  },
  plugins: []
} satisfies Config;
