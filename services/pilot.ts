import type { Vehicle } from "@/types";
const PREMIUM = ["audi", "bmw", "mercedes", "mercedes-benz", "volvo", "lexus", "porsche", "jaguar", "land rover"];

/** Categoría referencial por marca y año. No es una tasación. */
export function categoria(v: Vehicle, now = new Date().getFullYear()) {
  if (v.anio <= now - 30) return { nombre: "Clásico", icono: "🏛️" };
  if (PREMIUM.includes(v.marca.trim().toLowerCase())) return { nombre: "Gama alta", icono: "💎" };
  if (now - v.anio <= 5) return { nombre: "Gama nueva", icono: "✨" };
  if (now - v.anio <= 12) return { nombre: "Gama vigente", icono: "🔧" };
  return { nombre: "Con historia", icono: "🛣️" };
}

export interface Actividad { autos: Vehicle[]; piezas: number; cotizaciones: number; servicios: number; casco: boolean }
export function puntos(a: Actividad) {
  const ficha = a.autos.reduce((s, v) => s + 100 + (v.motor ? 20 : 0) + (v.version ? 20 : 0) + (v.vin ? 30 : 0) + (v.foto ? 50 : 0), 0);
  return ficha + Math.min(a.piezas, 20) * 5 + Math.min(a.cotizaciones, 20) * 15 + Math.min(a.servicios, 10) * 40 + (a.casco ? 50 : 0);
}
export const NIVELES = [["Aprendiz", 0], ["Piloto", 300], ["Piloto Pro", 600], ["Leyenda", 1000]] as const;
export function nivel(p: number) {
  const i = NIVELES.filter(([, min]) => p >= min).length - 1;
  const sig = NIVELES[i + 1];
  return { nombre: NIVELES[i][0], siguiente: sig?.[0], faltan: sig ? sig[1] - p : 0, avance: sig ? Math.round(((p - NIVELES[i][1]) / (sig[1] - NIVELES[i][1])) * 100) : 100 };
}
