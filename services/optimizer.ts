/** Función pura: sin React ni datos globales. */
export interface OptPart { id: string; cantidad: number }
export interface OptOffer { partId: string; storeId: string; unitPrice: number; compat: "verde" | "amarillo" | "rojo" }
export interface Line { partId: string; storeId: string; unitPrice: number; cantidad: number; total: number }
export interface StoreScenario { storeId: string; lines: Line[]; total: number; missing: string[] }

export interface OptResult {
  best: { lines: Line[]; total: number; storeIds: string[]; uncovered: string[] };
  singleStore: StoreScenario[];
  porVerificar: Line[];
  pendientes: string[];
  ahorro: number;
  comparadas: number;
}

export function optimize(parts: OptPart[], offers: OptOffer[], maxStores: number | null): OptResult {
  const ids = new Set(parts.map((p) => p.id));
  const usable = offers.filter((o) => ids.has(o.partId) && o.compat !== "rojo");
  const green = usable.filter((o) => o.compat === "verde");
  const stores = [...new Set(green.map((o) => o.storeId))].sort();
  const line = (p: OptPart, o: OptOffer): Line =>
    ({ partId: p.id, storeId: o.storeId, unitPrice: o.unitPrice, cantidad: p.cantidad, total: o.unitPrice * p.cantidad });
  const cheapest = (p: OptPart, allowed: string[]) =>
    green.filter((o) => o.partId === p.id && allowed.includes(o.storeId)).sort((a, b) => a.unitPrice - b.unitPrice)[0];
  const basket = (allowed: string[]) => {
    const lines = parts.flatMap((p) => { const o = cheapest(p, allowed); return o ? [line(p, o)] : []; });
    return { lines, total: lines.reduce((s, l) => s + l.total, 0), storeIds: [...new Set(lines.map((l) => l.storeId))] };
  };

  // Prioridad: cubrir más piezas, luego menor costo, luego menos tiendas.
  const limit = Math.min(maxStores ?? stores.length, stores.length);
  let best = basket([]);
  const search = (start: number, chosen: string[]) => {
    if (chosen.length) {
      const c = basket(chosen);
      const d = c.lines.length - best.lines.length || best.total - c.total || best.storeIds.length - c.storeIds.length;
      if (d > 0) best = c;
    }
    if (chosen.length >= limit) return;
    for (let i = start; i < stores.length; i++) search(i + 1, [...chosen, stores[i]]);
  };
  search(0, []);

  const hasGreen = (id: string) => green.some((o) => o.partId === id);
  const covered = new Set(best.lines.map((l) => l.partId));

  const singleStore = stores.map((storeId) => {
    const b = basket([storeId]);
    return { storeId, lines: b.lines, total: b.total, missing: parts.filter((p) => !b.lines.some((l) => l.partId === p.id)).map((p) => p.id) };
  });

  // Ahorro sobre las MISMAS piezas: la opción más cara de cada una contra la mejor combinación.
  let ahorro = 0, comparadas = 0;
  for (const l of best.lines) {
    const prices = green.filter((o) => o.partId === l.partId).map((o) => o.unitPrice);
    if (prices.length > 1) comparadas++;
    ahorro += (Math.max(...prices) - l.unitPrice) * l.cantidad;
  }

  return {
    best: { ...best, uncovered: parts.filter((p) => hasGreen(p.id) && !covered.has(p.id)).map((p) => p.id) },
    singleStore,
    porVerificar: usable.filter((o) => o.compat === "amarillo").map((o) => line(parts.find((p) => p.id === o.partId)!, o)),
    pendientes: parts.filter((p) => !usable.some((o) => o.partId === p.id)).map((p) => p.id),
    ahorro,
    comparadas,
  };
}
