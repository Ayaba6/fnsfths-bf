/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Playfair Display"', "Georgia", "serif"],
        sans: ['"Inter Variable"', "Inter", "system-ui", "sans-serif"],
      },
      colors: {
        // Couleurs de la première version : vert #15803d (green-700) et or #ca8a04 (yellow-600)
        foret: {
          50: "#f0fdf4", 100: "#dcfce7", 200: "#bbf7d0", 300: "#86efac", 400: "#4ade80",
          500: "#22c55e", 600: "#16a34a", 700: "#15803d", 800: "#166534", 900: "#14532d", 950: "#052e16",
        },
        or: {
          50: "#fefce8", 100: "#fef9c3", 200: "#fef08a", 300: "#fde047", 400: "#facc15",
          500: "#eab308", 600: "#ca8a04", 700: "#a16207", 800: "#854d0e", 900: "#713f12",
        },
        // Conservé pour les anciens écrans (attestations, lettres, cartes)
        tradition: { green: "#15803d", gold: "#ca8a04" },
      },
      boxShadow: {
        doux: "0 1px 2px rgba(16,24,40,.04), 0 4px 16px -4px rgba(16,24,40,.08)",
        eleve: "0 24px 48px -16px rgba(5,46,22,.28)",
      },
      animation: {
        marquee: "marquee 30s linear infinite",
        apparition: "apparition .6s ease-out both",
      },
      keyframes: {
        marquee: { "0%": { transform: "translateX(0%)" }, "100%": { transform: "translateX(-50%)" } },
        apparition: { "0%": { opacity: 0, transform: "translateY(12px)" }, "100%": { opacity: 1, transform: "none" } },
      },
    },
  },
  plugins: [],
}
