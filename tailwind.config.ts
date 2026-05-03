import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0a0a0f",
        surface: "#13131a",
        surface2: "#1a1a24",
        surface3: "#252533",
        border: "rgba(255,255,255,0.08)",
        border2: "rgba(255,255,255,0.14)",
        accent: { DEFAULT: "#a855f7", 2: "#ec4899", 3: "#06b6d4" },
        success: "#10b981",
        danger: "#ef4444",
        warn: "#f59e0b",
        text: "#f1f5f9",
        muted: { DEFAULT: "#71717a", 2: "#a1a1aa" },
      },
      fontFamily: {
        sans: ["Geist", "system-ui", "sans-serif"],
        mono: ["Geist Mono", "monospace"],
        display: ["Cabinet Grotesk", "Geist", "sans-serif"],
      },
      animation: {
        "fade-in": "fadeIn 0.3s ease",
        "scale-in": "scaleIn 0.2s ease",
        glow: "glow 3s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: { "0%": { opacity: "0", transform: "translateY(8px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
        scaleIn: { "0%": { opacity: "0", transform: "scale(0.95)" }, "100%": { opacity: "1", transform: "scale(1)" } },
        glow: { "0%,100%": { opacity: "0.4" }, "50%": { opacity: "0.8" } },
      },
    },
  },
  plugins: [],
};
export default config;
