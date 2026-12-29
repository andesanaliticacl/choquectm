import type { Zone } from "@/types";
/** Categorías de la tienda y el repuesto que las dibuja. */
export const CATEGORIAS: { zona: Zone; dibujos: string[] }[] = [
  { zona: "Mecánica", dibujos: ["Filtro de aceite", "Pastillas", "Bujías"] },
  { zona: "Carrocería", dibujos: ["Capó", "Parachoques"] },
  { zona: "Luces", dibujos: ["Óptico"] },
  { zona: "Enfriamiento", dibujos: ["Radiador"] },
  { zona: "Dirección", dibujos: ["Bandeja"] },
];
export const urlCategoria = (zona: string) => `/buscar?zona=${encodeURIComponent(zona)}`;
