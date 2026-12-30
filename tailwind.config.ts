import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#F2F6F8",
        brand: {
          50: "#EDF7FA",
          100: "#D6EBF1",
          200: "#B0D8E4",
          300: "#7ABDD0",
          400: "#4199B4",
          500: "#267B98",
          600: "#1B607A",
          700: "#184D63",
          800: "#173F52",
          900: "#143445",
          950: "#0B222E"
        },
        slate: {
          50: "#F5F8FA",
          100: "#EAF0F4",
          200: "#D8E2E9",
          300: "#B9C9D4",
          400: "#879EAD",
          500: "#617989",
          600: "#465E6E",
          700: "#344B5A",
          800: "#243A48",
          900: "#162D3A",
          950: "#0B202B"
        },
        star: "#D99A00"
      },
      fontFamily: {
        sans: [
          "Aptos",
          "Segoe UI Variable",
          "Microsoft YaHei",
          "PingFang SC",
          "system-ui",
          "sans-serif"
        ],
        display: [
          "Source Han Serif SC",
          "Noto Serif SC",
          "Songti SC",
          "STSong",
          "SimSun",
          "serif"
        ]
      },
      borderRadius: {
        md: "0.25rem",
        lg: "0.3125rem",
        xl: "0.375rem",
        "2xl": "0.5rem"
      },
      boxShadow: {
        panel: "0 1px 0 rgba(11, 32, 43, 0.04)"
      }
    }
  },
  plugins: []
} satisfies Config;
