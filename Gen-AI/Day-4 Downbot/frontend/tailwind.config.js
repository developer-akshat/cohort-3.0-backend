/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#20231f",
        muted: "#777b73",
        line: "#e8e9e3",
        canvas: "#f8f8f5",
        accent: "#6d795b",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 24px 80px -48px rgba(32, 35, 31, 0.22)",
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
};
