import { grossPrice } from "@/services/compat";
import type { PartKind } from "@/types";

/** Una línea de la cotización que la persona anota. El precio es por unidad. */
export interface Fila { key: number; partId: string; cantidad: string; price: string; code: string; kind: PartKind }
export const filaVacia = (key: number): Fila => ({ key, partId: "", cantidad: "1", price: "", code: "", kind: "desconocido" });

const vacia = (f: Fila) => !f.partId && !f.price && !f.code.trim();
const entero = (t: string) => { const n = Number(t); return t.trim() && Number.isInteger(n) && n > 0 ? n : 0; };

/** Revisa todas las filas. Las que quedaron en blanco no cuentan. */
export function revisarFilas(filas: Fila[]): { error: string } | { lineas: { partId: string; cantidad: number; price: number; code: string; kind: PartKind }[] } {
  const usadas = filas.map((f, i) => ({ f, n: i + 1 })).filter(({ f }) => !vacia(f));
  if (!usadas.length) return { error: "Agrega al menos un producto." };
  for (const { f, n } of usadas) {
    if (!f.partId) return { error: `Producto ${n}: elige qué repuesto es.` };
    if (!entero(f.cantidad)) return { error: `Producto ${n}: la cantidad debe ser 1 o más.` };
    if (!entero(f.price)) return { error: `Producto ${n}: ingresa el precio en pesos, sin puntos.` };
    if (usadas.some((x) => x.n < n && x.f.partId === f.partId)) return { error: `Producto ${n}: está repetido. Suma la cantidad en una sola fila.` };
  }
  return { lineas: usadas.map(({ f }) => ({ partId: f.partId, cantidad: entero(f.cantidad), price: entero(f.price), code: f.code.trim(), kind: f.kind })) };
}

/** Total con IVA de lo que ya está escrito. */
export const totalFilas = (filas: Fila[], iva: boolean) =>
  filas.reduce((t, f) => t + (entero(f.price) ? grossPrice({ price: entero(f.price), priceIncludesVat: iva }) * entero(f.cantidad) : 0), 0);
