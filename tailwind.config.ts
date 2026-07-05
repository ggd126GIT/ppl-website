import type { Config } from "tailwindcss"

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          purple: "#9352a1",
          purpleLight: "#a945cc",
          orange: "#fd9224",
          gold: "#ffc82b",
          dark: "#232b31",
        },
      },
      fontFamily: {
        sans: ["var(--font-work-sans)", "sans-serif"],
      },
      backgroundImage: {
        "brand-gradient": "linear-gradient(120deg, #a945cc 0%, #fd9224 100%)",
      },
    },
  },
  plugins: [],
}
export default config
