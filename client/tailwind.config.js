/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#05060a",
        surface: "#0b0e16",
        panel: "#0f1320",
        edge: "#1d2335",
        ink: "#cfd6e4",
        muted: "#7a849a",
        accent: "#22d3ee",
        accent2: "#a855f7",
        danger: "#ef4444",
        ok: "#22c55e",
        warn: "#f59e0b",
        rarity: {
          common: "#9ca3af",
          uncommon: "#22c55e",
          rare: "#3b82f6",
          epic: "#a855f7",
          legendary: "#f59e0b",
          mythic: "#ec4899",
          unique: "#ef4444",
        },
      },
      fontFamily: {
        mono: ["'JetBrains Mono'", "ui-monospace", "Menlo", "monospace"],
      },
      boxShadow: {
        glow: "0 0 0 1px #22d3ee44, 0 0 20px #22d3ee22",
        glowp: "0 0 0 1px #a855f744, 0 0 20px #a855f722",
      },
      keyframes: {
        scanline: {
          "0%": { backgroundPosition: "0 0" },
          "100%": { backgroundPosition: "0 100%" },
        },
        flicker: {
          "0%,100%": { opacity: "1" },
          "50%": { opacity: "0.95" },
        },
      },
      animation: {
        scanline: "scanline 8s linear infinite",
        flicker: "flicker 4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
