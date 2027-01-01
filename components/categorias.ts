import type { Zone } from "@/types";
/** Categorías de la tienda con una foto real. "pieza" es un producto sobre fondo blanco; las demás son fotos del taller de Garage Roberto Espinoza. */
export const CATEGORIAS: { zona: Zone; foto: string; pieza?: boolean }[] = [
  { zona: "Mecánica", foto: "/categorias/mecanica.webp" },
  { zona: "Carrocería", foto: "/categorias/carroceria.webp" },
  { zona: "Luces", foto: "/categorias/luces.webp" },
  { zona: "Enfriamiento", foto: "/productos/radiador-agua-jac-s3-1-5-marca-aqbp.webp", pieza: true },
  { zona: "Dirección", foto: "/productos/amortiguadores-delanteros-faw-t80-mamutt-2015-al-2021-par.webp", pieza: true },
];
export const urlCategoria = (zona: string) => `/buscar?zona=${encodeURIComponent(zona)}`;
