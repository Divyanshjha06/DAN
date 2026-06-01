export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#111827",
        brand: "#2563eb",
        mint: "#0f766e",
        coral: "#e11d48"
      },
      boxShadow: {
        soft: "0 18px 50px -24px rgb(15 23 42 / 0.45)"
      }
    }
  },
  plugins: []
};
