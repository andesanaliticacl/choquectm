import type { Config } from "tailwindcss";
const v = (n: string) => `rgb(var(--${n}) / <alpha-value>)`;

export default {
  content: ["./app/**/*.tsx", "./components/**/*.tsx"],
  theme: { extend: {
    colors: {
      // Los valores viven en globals.css para poder cambiar de estilo.
      ambar: { 50: v("ambar-50"), 100: v("ambar-100"), 300: v("ambar-300"), 400: v("ambar-400"), 500: v("ambar-500"), 700: v("ambar-700") },
      petroleo: { 50: v("tinta-50"), 100: v("tinta-100"), 600: v("tinta-600"), 800: v("tinta-800"), 900: v("tinta-900") },
      side: { DEFAULT: v("side"), fg: v("side-fg") },
      panel: v("panel"),
      ahorro: { 50: "#e9f8ef", 600: "#157a42" },
      alerta: { 50: "#fdefee", 600: "#c2413b" },
    },
    fontFamily: { sans: ["var(--font-jakarta)", "system-ui", "sans-serif"] },
    boxShadow: { suave: "0 6px 24px -8px rgba(11,46,56,.14)" },
  } },
} satisfies Config;
