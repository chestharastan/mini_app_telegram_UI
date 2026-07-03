/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Driven by Telegram theme params (set as CSS vars in telegram.js).
        tg: {
          bg: "var(--tg-bg, #ffffff)",
          text: "var(--tg-text, #000000)",
          hint: "var(--tg-hint, #999999)",
          link: "var(--tg-link, #2481cc)",
          button: "var(--tg-button, #2481cc)",
          buttonText: "var(--tg-button-text, #ffffff)",
          secondaryBg: "var(--tg-secondary-bg, #f1f1f1)",
        },
      },
    },
  },
  plugins: [],
};
