import { describe, expect, it } from "vitest";
import { catalog, seedOffers } from "@/mock/seed";
import { hacerBalance, leerCantidad, leerFicha, prepararComparacion, type Prioridad } from "@/services/comparar";
import type { Offer, Vehicle } from "@/types";

const offers = seedOffers(new Date("2026-12-29T12:00:00Z"));
const auto = (marca: string, modelo: string, anio: number): Vehicle => ({ id: "a", marca, modelo, anio, version: "", fase: "", motor: "", patente: "", vin: "", tipo: "SUV" });
const id = (nombre: string) => { const p = catalog.find((c) => c.nombre === nombre); if (!p) throw new Error(nombre); return p.id; };
const ver = (nombres: string[], v: Vehicle | null = null, prioridad: Prioridad = "equilibrio", of: Offer[] = offers) =>
  hacerBalance(prepararComparacion(nombres.map(id), catalog, of, v), prioridad, !!v)!;

const D3 = "Liquido Frenos Dot 3 500ml Bosch", D3x2 = "Liquido De Frenos Bosch Dot 3 500 Ml (pack 2)";
const G1 = "Grasa Litio Lubrax AUTOLITH 2 500g Autos Camionetas", G2 = "Grasa Multiproposito Roja Litio Lubrax 500 Gramos";
const conPrecio = (nombre: string, cambio: Partial<Offer>, base = offers) => base.map((o) => (o.partId === id(nombre) ? { ...o, ...cambio } : o));
const TOTAL = "Aceite para motor Total semi-sintético 10W-40 para auto/camioneta de 1 unidad", LUBRAX = "Aceite para motor Lubrax semi-sintético 10W-40 para auto/camioneta de 1 unidad";

describe("comparar productos", () => {
  it("lee la cantidad solo cuando está clara", () => {
    expect(leerCantidad("Refrigerante Federal 3.785 Lt Rojo")).toMatchObject({ valor: 3.785, unidad: "litro" });
    expect(leerCantidad(D3x2)).toMatchObject({ valor: 1, texto: "2 de 500 ml" });
    expect(leerCantidad("Grasa Litio 500g Autos")).toMatchObject({ valor: 0.5, unidad: "kilo" });
    expect(leerCantidad("Aceite Lubrax Valora 5w-30 Sintetico Pack 2 Lt")).toBeNull();
    expect(leerCantidad("Radiador Agua Jac S3 1.5 Marca Aqbp")).toBeNull();
  });
  it("lee viscosidad, DOT y posición", () => {
    expect(leerFicha("Aceite Stp 5w-30 Quantum").especificacion).toBe("5W-30");
    expect(leerFicha(D3).especificacion).toBe("DOT 3");
    expect(leerFicha("Bandeja Izquierda Chery").lado).toBe("izquierdo");
    expect(leerFicha("Sensor Aceite Foton Midi 1.3").tipo).not.toBe(leerFicha("Aceite Motor 10w-40").tipo);
  });
  it("entre envases distintos gana el precio por litro, no el precio suelto", () => {
    const grande = "Aceite 80w-90 Vistony Gear Oil Gl5 3 Litros";
    const of = offers.map((o) => (o.partId === id(D3) ? { ...o, price: 10000 } : o));
    const b = ver([D3, D3x2], null, "precio", of);
    expect(b.ganador).toBe(id(D3x2));
    expect(b.detalle).toContain("por litro");
    expect(leerCantidad(grande)?.valor).toBe(3);
  });
  it("una diferencia de $1 por litro es un empate", () => {
    expect(ver([D3, D3x2])).toMatchObject({ ganador: null, titulo: "Están empatados" });
  });
  it("entre iguales gana el más barato y muestra cuánto más cuesta el otro", () => {
    const b = ver([G1, G2], null, "equilibrio", conPrecio(G1, { price: 9000 }));
    expect(b.ganador).toBe(id(G2));
    expect(b.puntos[id(G1)].ojo).toContain("Cuesta $2.400 más por kilo.");
  });
  it("si un envase no dice cuánto trae, no declara ganador", () => {
    const b = ver([TOTAL, LUBRAX]);
    expect(b).toMatchObject({ ganador: null, comparables: false, titulo: "Falta saber cuánto trae cada uno" });
    expect(b.detalle).toContain("el 2 ($32.500)");
  });
  it("no elige ganador si no se reemplazan entre sí", () => {
    expect(ver([TOTAL, "Radiador Agua Chery Iq 1.1"])).toMatchObject({ ganador: null, titulo: "Son productos distintos" });
    expect(ver([TOTAL, "Aceite Stp 5w-30 Quantum Synthetic Advance Gasoline/diesel"])).toMatchObject({ ganador: null, titulo: "No son iguales entre sí" });
    expect(ver(["Óptico izquierdo", "Óptico derecho"])).toMatchObject({ ganador: null, comparables: false });
  });
  it("sin auto no adivina; con auto descarta lo que no le sirve aunque sea más barato", () => {
    const pastillas = ["Pastillas Chery Tiggo 3 1.5 2020 Al 2023", "Pastillas Chery Arrizo 3 1.5 2018-2021"];
    expect(ver(pastillas)).toMatchObject({ ganador: null, titulo: "Depende de tu auto" });
    expect(ver(pastillas, auto("Chery", "Tiggo 3", 2021), "precio").ganador).toBe(id(pastillas[0]));
    expect(ver(pastillas, auto("Foton", "Midi", 2019))).toMatchObject({ ganador: null, titulo: "Ninguno le sirve a tu auto" });
  });
  it("nunca recomienda algo agotado", () => {
    expect(ver([G1, G2], null, "precio", conPrecio(G2, { price: 5000, agotado: true })).ganador).toBe(id(G1));
  });
  it("la prioridad cambia el resultado", () => {
    const of = conPrecio(G1, { price: 9000, kind: "original" });
    expect(ver([G1, G2], null, "precio", of).ganador).toBe(id(G2));
    expect(ver([G1, G2], null, "original", of).ganador).toBe(id(G1));
  });
  it("con un solo producto no hay balance, y dice cuando empatan", () => {
    expect(hacerBalance(prepararComparacion([id(D3)], catalog, offers, null), "precio", false)).toBeNull();
    expect(ver([G1, G2]).titulo).toBe("Están empatados");
  });
});
