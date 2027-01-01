import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FOTOS } from "@/data/fotos";
import { catalog, seedOffers } from "@/mock/seed";
import { buscarRepuestos, FILTROS } from "@/services/buscar";
import { storeMessage } from "@/services/message";
import { filaVacia, revisarFilas, totalFilas } from "@/services/cotizacion";

const fila = (key: number, partId: string, price: string, cantidad = "1") => ({ ...filaVacia(key), partId, price, cantidad });

describe("cotización con varios productos", () => {
  it("guarda todas las filas y salta las que quedaron en blanco", () => {
    const r = revisarFilas([fila(1, "capo", "120000"), filaVacia(2), fila(3, "radiador", "45000", "2")]);
    expect("lineas" in r && r.lineas.map((l) => [l.partId, l.cantidad, l.price])).toEqual([["capo", 1, 120000], ["radiador", 2, 45000]]);
  });
  it("avisa en qué producto está el problema", () => {
    expect(revisarFilas([filaVacia(1)])).toEqual({ error: "Agrega al menos un producto." });
    expect(revisarFilas([fila(1, "capo", "1000"), fila(2, "", "500")])).toEqual({ error: "Producto 2: elige qué repuesto es." });
    expect(revisarFilas([fila(1, "capo", "")])).toHaveProperty("error", expect.stringContaining("precio"));
    expect(revisarFilas([fila(1, "capo", "10", "0")])).toHaveProperty("error", expect.stringContaining("cantidad"));
    expect(revisarFilas([fila(1, "capo", "10"), fila(2, "capo", "20")])).toHaveProperty("error", expect.stringContaining("repetido"));
  });
  it("suma cantidades y agrega el IVA cuando el precio es neto", () => {
    const filas = [fila(1, "capo", "10000"), fila(2, "radiador", "5000", "2"), filaVacia(3)];
    expect(totalFilas(filas, true)).toBe(20000);
    expect(totalFilas(filas, false)).toBe(23800);
  });
});

it("el mensaje a la tienda no deja huecos si faltan datos del auto", () => {
  const auto = { id: "x", marca: "Foton", modelo: "Midi", anio: 2016, version: "", fase: "", motor: "1.3", patente: "", vin: "", tipo: "Furgón" as const };
  expect(storeMessage(auto, [])).toContain("Foton Midi 2016, motor 1.3\n");
});

describe("fotos de productos", () => {
  seedOffers(); // agrega al catálogo los productos de la tienda
  it("cada foto es de un repuesto que existe, tiene archivo y dice de quién es", () => {
    for (const [id, f] of Object.entries(FOTOS)) {
      expect(catalog.some((c) => c.id === id), id).toBe(true);
      expect(existsSync(`public${f.src}`), f.src).toBe(true);
      expect(f.de.length, id).toBeGreaterThan(0);
    }
  });
  it("salen primero los que tienen foto, sin adelantarse a lo que le sirve al auto", () => {
    const d = { catalog, offers: seedOffers(), q: "", f: FILTROS, seguidos: [] };
    expect(buscarRepuestos({ ...d, auto: null }).slice(0, 12).every((r) => FOTOS[r.p.id])).toBe(true);
    const midi = { id: "x", marca: "Foton", modelo: "Midi", anio: 2016, version: "", fase: "", motor: "1.3", patente: "", vin: "", tipo: "Furgón" as const };
    const r = buscarRepuestos({ ...d, auto: midi });
    const verdes = r.map((x) => x.ofertas[0]?.compat?.estado === "verde" && !x.ofertas[0].o.agotado);
    expect(verdes.lastIndexOf(true)).toBe(verdes.filter(Boolean).length - 1);
  });
  it("todos los productos de Mercado Libre tienen foto", () => {
    const ml = catalog.filter((c) => c.id.startsWith("coroca-ml-"));
    expect(ml).toHaveLength(44);
    expect(ml.filter((c) => !FOTOS[c.id]).map((c) => c.id)).toEqual([]);
  });
});
