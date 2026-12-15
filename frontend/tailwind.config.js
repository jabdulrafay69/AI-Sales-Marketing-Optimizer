/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Deep obsidian and charcoal tones for a sleek, executive dark mode
        ink: {
          950: "#070709", // Deepest background (page)
          900: "#0e0e12", // Card / panel background
          800: "#16161d", // Elevated card / input background
          700: "#22222c", // Borders / hover states
          600: "#323240", // Subtle divider / muted accents
        },
        // Refined crimson / ruby red palette
        brand: {
          300: "#fca5a5", // Soft red for subtle highlights
          400: "#f87171", // Hover text / secondary links
          500: "#dc2626", // Primary brand red (buttons, active tabs)
          600: "#b91c1c", // Button hover / pressed state
        },
        // Keep mint for positive metrics/ROI, slightly desaturated for classy look
        mint: "#34d399",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        // Professional subtle depth instead of heavy glow
        card: "0 4px 20px -2px rgba(0, 0, 0, 0.6)",
      },
    },
  },
  plugins: [],
};