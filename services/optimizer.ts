import type { ListItem, MaxStores, Offer, Part, Store, Vehicle } from "@/types";
import { finalPrice } from "@/utils/money";
import { checkCompatibility, type Compatibility } from "./compatibility";

export interface PricedOffer {
  offer: Offer;
  part: Part;
  store: Store;
  quantity: number;
  unitPrice: number;
  total: number;
  compatibility: Compatibility;
}

export interface Combination {
  lines: PricedOffer[];
  storeIds: string[];
  total: number;
  /** Piezas con oferta compatible que esta combinación no alcanza a cubrir. */
  uncovered: Part[];
}

export interface SingleStoreScenario {
  store: Store;
  total: number;
  covered: Part[];
  /** Todo lo de la lista que esta tienda no resuelve con una pieza compatible. */
  missing: Part[];
}

export interface OptimizerResult {
  /** Todas las ofertas de cada pieza, de menor a mayor precio (incompatibles incluidas, para mostrarlas). */
  offersByPart: Map<string, PricedOffer[]>;
  /** Escenario A */
  singleStore: SingleStoreScenario[];
  /** Escenario B */
  best: Combination;
  /** Escenario C. `null` = despacho por cotizar. */
  withShipping: { shipping: number; total: number } | null;
  toVerify: PricedOffer[];
  pending: Part[];
  /** Lo que costarían las mismas piezas de `best` en su opción más cara. */
  baseline: number;
  savings: number;
}

export interface OptimizerInput {
  vehicle: Vehicle;
  items: ListItem[];
  parts: Part[];
  offers: Offer[];
  stores: Store[];
  maxStores: MaxStores;
}

const sum = (lines: PricedOffer[]) => lines.reduce((acc, l) => acc + l.total, 0);
const partnerCount = (lines: PricedOffer[]) => lines.filter((l) => l.store.isPartner).length;

const byPrice = (a: PricedOffer, b: PricedOffer) =>
  a.unitPrice - b.unitPrice ||
  Number(b.store.isPartner) - Number(a.store.isPartner) ||
  a.store.id.localeCompare(b.store.id);

function buildCombination(compatible: Map<string, PricedOffer[]>, storeIds: Set<string>): Combination {
  const lines: PricedOffer[] = [];
  const uncovered: Part[] = [];
  for (const offers of compatible.values()) {
    const cheapest = offers.find((o) => storeIds.has(o.store.id)); // ya vienen ordenadas
    if (cheapest) lines.push(cheapest);
    else if (offers[0]) uncovered.push(offers[0].part);
  }
  return { lines, uncovered, total: sum(lines), storeIds: [...new Set(lines.map((l) => l.store.id))] };
}

/** Negativo si `a` es mejor: más piezas cubiertas, menor costo, más partner, menos tiendas. */
function compareCombinations(a: Combination, b: Combination): number {
  return (
    b.lines.length - a.lines.length ||
    a.total - b.total ||
    partnerCount(b.lines) - partnerCount(a.lines) ||
    a.storeIds.length - b.storeIds.length
  );
}

function* subsets(ids: string[], max: number, start = 0, current: string[] = []): Generator<string[]> {
  yield current;
  if (current.length === max) return;
  for (let i = start; i < ids.length; i++) yield* subsets(ids, max, i + 1, [...current, ids[i]!]);
}

export function optimize({ vehicle, items, parts, offers, stores, maxStores }: OptimizerInput): OptimizerResult {
  const partById = new Map(parts.map((p) => [p.id, p]));
  const storeById = new Map(stores.map((s) => [s.id, s]));
  const offersByPart = new Map<string, PricedOffer[]>();
  const compatible = new Map<string, PricedOffer[]>();
  const toVerify: PricedOffer[] = [];
  const pending: Part[] = [];
  const listed: Part[] = [];

  for (const item of items) {
    const part = partById.get(item.partId);
    if (!part) continue;
    listed.push(part);
    const priced = offers
      .filter((o) => o.partId === part.id)
      .flatMap((offer): PricedOffer[] => {
        const store = storeById.get(offer.storeId);
        if (!store) return [];
        const unitPrice = finalPrice(offer.price, offer.priceIncludesVat);
        return [{
          offer, part, store, unitPrice,
          quantity: item.quantity,
          total: unitPrice * item.quantity,
          compatibility: checkCompatibility(vehicle, offer.fitment, part.side),
        }];
      })
      .sort(byPrice);
    offersByPart.set(part.id, priced);

    const ok = priced.filter((o) => o.compatibility.status === "COMPATIBLE");
    const verify = priced.filter((o) => o.compatibility.status === "VERIFY");
    if (ok.length) compatible.set(part.id, ok);
    toVerify.push(...verify);
    if (!ok.length && !verify.length) pending.push(part);
  }

  const activeStores = [...new Set([...compatible.values()].flat().map((o) => o.store.id))].sort();
  const limit = maxStores ?? activeStores.length;

  let best = buildCombination(compatible, new Set());
  for (const subset of subsets(activeStores, limit)) {
    const candidate = buildCombination(compatible, new Set(subset));
    if (compareCombinations(candidate, best) < 0) best = candidate;
  }

  const singleStore = activeStores
    .map((id): SingleStoreScenario => {
      const combo = buildCombination(compatible, new Set([id]));
      const covered = combo.lines.map((l) => l.part);
      return { store: storeById.get(id)!, total: combo.total, covered, missing: listed.filter((p) => !covered.includes(p)) };
    })
    .sort((a, b) => b.covered.length - a.covered.length || a.total - b.total);

  const baseline = best.lines.reduce(
    (acc, line) => acc + Math.max(...compatible.get(line.part.id)!.map((o) => o.total)), 0,
  );

  const shippingCosts = best.storeIds.map((id) => storeById.get(id)?.shippingCost);
  const shippingKnown = shippingCosts.length > 0 && shippingCosts.every((c) => c !== undefined);
  const shipping = shippingCosts.reduce<number>((acc, c) => acc + (c ?? 0), 0);

  return {
    offersByPart, singleStore, best, toVerify, pending, baseline,
    withShipping: shippingKnown ? { shipping, total: best.total + shipping } : null,
    savings: baseline - best.total,
  };
}
