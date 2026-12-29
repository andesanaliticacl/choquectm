import type { Config } from "tailwindcss";
const v = (n: string) => `rgb(var(--${n}) / <alpha-value>)`;

export default {
  content: ["./app/**/*.tsx", "./components/**/*.tsx"],
  theme: { extend: {
    colors: {
      // Los valores viven en globals.css para poder cambiar entre oscuro y claro.
      fondo: v("fondo"), carta: v("carta"), barra: v("barra"), panel: v("panel"),
      ambar: { 50: v("ambar-50"), 100: v("ambar-100"), 300: v("ambar-300"), 400: v("ambar-400"), 500: v("ambar-500"), 700: v("ambar-700") },
      petroleo: { 50: v("tinta-50"), 100: v("tinta-100"), 600: v("tinta-600"), 800: v("tinta-800"), 900: v("tinta-900") },
      ahorro: { 50: v("ahorro-50"), 600: v("ahorro-600") },
      alerta: { 50: v("alerta-50"), 600: v("alerta-600") },
    },
    fontFamily: { sans: ["var(--font-texto)", "system-ui", "sans-serif"], titular: ["var(--font-titular)", "Impact", "sans-serif"] },
    // Nada bajo 16 px: se lee bien en el celular.
    fontSize: { xs: ["1rem", "1.35rem"], sm: ["1rem", "1.45rem"] },
    fontWeight: { extrabold: "700", black: "700" },
  } },
} satisfies Config;
