import { describe, expect, it } from "vitest";
import { catalog, seedOffers } from "@/mock/seed";
import { buscarRepuestos, FILTROS, type Filtros } from "@/services/buscar";
import type { Vehicle } from "@/types";

const offers = seedOffers(new Date("2026-12-29T12:00:00Z"));
const symbol: Vehicle = { id: "a", marca: "Renault", modelo: "Symbol", anio: 2018, version: "", fase: "Fase II", motor: "K7M", patente: "BB-CD 32", vin: "", tipo: "Sedán" };
const buscar = (q: string, f: Partial<Filtros> = {}, auto: Vehicle | null = null, seguidos: string[] = []) => buscarRepuestos({ catalog, offers, auto, q, f: { ...FILTROS, ...f }, seguidos });

describe("buscador", () => {
  it("funciona sin auto guardado y sin inventar compatibilidad", () => {
    const r = buscar("termostato foton");
    expect(r.map((x) => x.p.nombre)).toEqual(["Termostato Foton Midi 1.3"]);
    expect(r[0].ofertas[0]).toMatchObject({ price: 16100, compat: null });
  });
  it("parte por lo disponible y deja al final lo agotado o sin precio", () => {
    const r = buscar("");
    expect(r[0].ofertas[0].o).toMatchObject({ origin: "colaborador" });
    expect(r[0].ofertas[0].o.agotado).toBeFalsy();
    const conStock = r.map((x) => !!x.ofertas[0] && !x.ofertas[0].o.agotado);
    expect(conStock.lastIndexOf(true)).toBeLessThan(conStock.indexOf(false));
  });
  it("con auto, pone primero lo que le sirve", () => {
    expect(buscar("capo", {}, symbol)[0].ofertas[0]).toMatchObject({ price: 115490, compat: { estado: "verde" } });
    expect(buscar("", {}, symbol)[0].ofertas[0].compat?.estado).toBe("verde");
    expect(buscar("termostato", {}, symbol)[0].ofertas[0].compat?.estado).toBe("rojo");
  });
  it("ordena por precio y deja sin precio al final", () => {
    const precios = buscar("", { orden: "menor" }).map((x) => x.ofertas[0]?.price ?? Infinity);
    expect(precios).toEqual([...precios].sort((a, b) => a - b));
  });
  it("filtra por tienda, marca, precio y guardados", () => {
    expect(buscar("", { tienda: "coroca" })).toHaveLength(22);
    expect(buscar("", { marca: "Chery" }).every((x) => x.ofertas.every((y) => y.o.fits?.marca === "Chery"))).toBe(true);
    expect(buscar("", { tienda: "coroca", max: "10000" }).every((x) => x.ofertas[0].price <= 10000)).toBe(true);
    expect(buscar("", { siguiendo: "si" }, null, ["capo"]).map((x) => x.p.id)).toEqual(["capo"]);
  });
});
