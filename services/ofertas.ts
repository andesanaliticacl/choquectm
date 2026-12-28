import type { PricePoint } from "@/types";

/** Cuánto bajó el precio respecto del registro anterior de esa tienda (0 si no bajó o no hay con qué comparar). */
export function bajada(history: PricePoint[], partId: string, storeId: string): { monto: number; pct: number; antes: number } | null {
  const h = history.filter((p) => p.partId === partId && p.storeId === storeId).sort((a, b) => a.date.localeCompare(b.date));
  if (h.length < 2) return null;
  const antes = h[h.length - 2].price, ahora = h[h.length - 1].price;
  return ahora < antes ? { monto: antes - ahora, pct: Math.round((1 - ahora / antes) * 100), antes } : null;
}
