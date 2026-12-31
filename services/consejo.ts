import type { Forecast } from "@/services/priceForecast";

export interface Consejo { tono: "compra" | "espera" | "tranquilo" | "sin-datos"; titulo: string; detalle: string }

/** Traduce la proyección a una frase corta. Sin historial suficiente, no adivina. */
export function consejo(f: Forecast | null, meses: number, seguridad: boolean): Consejo {
  if (!f) return { tono: "sin-datos", titulo: "Todavía no sabemos si subirá o bajará", detalle: `Llevamos ${meses} de los 6 meses de precios que necesitamos.` };
  if (f.tendencia === "Subiendo") return { tono: "compra", titulo: "Conviene comprar ahora", detalle: "El precio viene subiendo." };
  if (f.tendencia === "Estable") return { tono: "tranquilo", titulo: "Compra cuando quieras", detalle: "El precio casi no se mueve." };
  return seguridad
    ? { tono: "tranquilo", titulo: "No esperes por el precio", detalle: "Viene bajando, pero es una pieza de seguridad." }
    : { tono: "espera", titulo: "Si puedes, espera", detalle: "El precio viene bajando." };
}

export const esSeguridad = (p: { zona: string; nombre: string }) => p.zona === "Luces" || p.zona === "Dirección" || /freno|pastilla|balata/i.test(p.nombre);
