import { describe, expect, it } from "vitest";
import { seedOffers, seedParts, seedStores, seedVehicles, TEMPLATES } from "@/mock/seed";
import { optimize } from "@/services/optimizer";
import type { MaxStores, Offer, Store } from "@/types";

const vehicle = seedVehicles[0]!;
const FRONTAL: readonly string[] = TEMPLATES[0].partIds;

function run(over: { ids?: readonly string[]; maxStores?: MaxStores; offers?: Offer[]; stores?: Store[]; qty?: number } = {}) {
  return optimize({
    vehicle, parts: seedParts, offers: over.offers ?? seedOffers, stores: over.stores ?? seedStores,
    maxStores: over.maxStores ?? null,
    items: (over.ids ?? FRONTAL).map((partId) => ({ partId, quantity: over.qty ?? 1, note: "", required: true })),
  });
}
const subtotal = (r: ReturnType<typeof run>, storeId: string) =>
  r.best.lines.filter((l) => l.store.id === storeId).reduce((a, l) => a + l.total, 0);
const ids = (r: ReturnType<typeof run>, storeId: string) =>
  r.best.lines.filter((l) => l.store.id === storeId).map((l) => l.part.id).sort();

describe("optimizador con la plantilla Choque frontal", () => {
  it("reparte entre Comauto ($607.890) y Bolomey ($90.780): $698.670", () => {
    const r = run();
    expect(ids(r, "comauto")).toEqual(["bisagra-der", "bisagra-izq", "capo", "chapa", "condensador", "frontal", "mascara", "optico-der", "optico-izq", "radiador"]);
    expect(ids(r, "bolomey")).toEqual(["electroventilador", "tapabarro-izq"]);
    expect(subtotal(r, "comauto")).toBe(607_890);
    expect(subtotal(r, "bolomey")).toBe(90_780);
    expect(r.best.total).toBe(698_670);
  });

  it("da lo mismo con el máximo por defecto de 2 tiendas", () => expect(run({ maxStores: 2 }).best.total).toBe(698_670));

  it("deja el radiador de Bolomey por verificar y fuera del total", () => {
    const r = run();
    expect(r.toVerify.map((o) => [o.offer.id, o.unitPrice])).toEqual([["bolomey-radiador", 43_700]]);
    expect(r.toVerify[0]!.compatibility.reason).toBe("Cotizado para motor K9K. Verificar compatibilidad con K7M.");
    expect(r.best.lines.some((l) => l.offer.id === "bolomey-radiador")).toBe(false);
  });

  it("deja parachoques y depósito pendientes de cotizar", () =>
    expect(run().pending.map((p) => p.id)).toEqual(["parachoques-del", "deposito"]));

  it("recalcula sin las bisagras: $578.930 y $669.710", () => {
    const r = run({ ids: FRONTAL.filter((id) => !id.startsWith("bisagra")) });
    expect(subtotal(r, "comauto")).toBe(578_930);
    expect(r.best.total).toBe(669_710);
  });

  it("con 1 tienda elige la que más cubre e informa lo que falta en cada una", () => {
    const r = run({ maxStores: 1 });
    expect(r.best.storeIds).toEqual(["comauto"]);
    expect(r.best.uncovered.map((p) => p.id)).toEqual(["tapabarro-izq", "electroventilador"]);
    const missing = Object.fromEntries(r.singleStore.map((s) => [s.store.id, s.missing.map((p) => p.id)]));
    expect(missing.comauto).toEqual(["parachoques-del", "tapabarro-izq", "electroventilador", "deposito"]);
    expect(missing.bolomey).toEqual(["bisagra-izq", "bisagra-der", "chapa", "mascara", "frontal", "parachoques-del", "radiador", "deposito"]);
  });

  it("calcula el ahorro sobre las mismas piezas", () => {
    // capó 23.490 + ópticos 2 × 9.500 + condensador 3.960
    const r = run();
    expect(r.savings).toBe(46_450);
    expect(r.baseline - r.best.total).toBe(r.savings);
  });

  it("deja el despacho por cotizar si falta algún costo", () => {
    expect(run().withShipping).toBeNull();
    const stores = seedStores.map((s) => ({ ...s, shippingCost: 5_000 }));
    expect(run({ stores }).withShipping).toEqual({ shipping: 10_000, total: 708_670 });
  });
});

describe("reglas generales", () => {
  const offer = (storeId: string, price: number, extra: Partial<Offer> = {}): Offer => ({
    id: `${storeId}-x`, partId: "capo", storeId, price, priceIncludesVat: true,
    fitment: { confirmedVehicleId: vehicle.id }, ...extra,
  });

  it("prefiere al partner si empata en precio", () =>
    expect(run({ ids: ["capo"], offers: [offer("bolomey", 100), offer("coroca", 100)] }).best.storeIds).toEqual(["coroca"]));

  it("no prefiere al partner si es más caro", () =>
    expect(run({ ids: ["capo"], offers: [offer("bolomey", 100), offer("coroca", 101)] }).best.storeIds).toEqual(["bolomey"]));

  it("a igual precio usa menos tiendas", () => {
    const offers = [offer("adriazola", 100), offer("bolomey", 100), { ...offer("bolomey", 50), id: "b2", partId: "chapa" }];
    expect(run({ ids: ["capo", "chapa"], offers }).best.storeIds).toEqual(["bolomey"]);
  });

  it("nunca compra ni ofrece verificar una pieza incompatible", () => {
    const r = run({ ids: ["capo"], offers: [offer("bolomey", 1, { fitment: { make: "Kia" } })] });
    expect(r.best.lines).toEqual([]);
    expect(r.toVerify).toEqual([]);
    expect(r.pending.map((p) => p.id)).toEqual(["capo"]);
  });

  it("multiplica por cantidad y suma el IVA de los precios netos", () => {
    const r = run({ ids: ["capo"], qty: 2, offers: [offer("bolomey", 100_000, { priceIncludesVat: false })] });
    expect(r.best.total).toBe(238_000);
  });

  it("funciona con la lista vacía", () => {
    const r = run({ ids: [] });
    expect([r.best.total, r.savings, r.withShipping]).toEqual([0, 0, null]);
  });
});
