import { describe, expect, it } from "vitest";
import { optimize } from "@/services/optimizer";
import { categoria, nivel } from "@/services/pilot";
import { marchaBlanca } from "@/services/marcha";
import { carrocerias, tipoValido } from "@/services/autos";
import { bajada } from "@/services/ofertas";
import { mensajeSumate, validarSumate } from "@/services/sumate";
import { parseList } from "@/services/parseList";
import { forecast } from "@/services/priceForecast";
import { evaluateCompat, grossPrice } from "@/services/compat";
import { listItem, seedHistory, seedOffers, templates, vehicles as iniciales } from "@/mock/seed";
import { sinAutoDeEjemplo, type Saved } from "@/services/storage";
import type { Vehicle } from "@/types";

const vehicles: Vehicle[] = [{ id: "symbol", marca: "Renault", modelo: "Symbol", anio: 2018, version: "Zen 1.6", fase: "Fase II", motor: "K7M", patente: "BB-CD 32", vin: "", tipo: "Sedán" }];

const offers = seedOffers();
const run = (skip: string[] = [], max: number | null = null) => {
  const items = templates["Choque frontal"].filter((id) => !skip.includes(id)).map((id) => listItem("symbol", id));
  return optimize(
    items.map((i) => ({ id: i.partId, cantidad: i.cantidad })),
    offers.filter((o) => items.some((i) => i.partId === o.partId)).map((o) => ({
      partId: o.partId, storeId: o.storeId, unitPrice: grossPrice(o),
      compat: evaluateCompat(o, vehicles[0], items.find((i) => i.partId === o.partId)!.zona).estado,
    })),
    max,
  );
};
const storeTotal = (r: ReturnType<typeof run>, s: string) => r.best.lines.filter((l) => l.storeId === s).reduce((a, l) => a + l.total, 0);

describe("optimizador", () => {
  it("mejor combinación sin límite", () => {
    const r = run();
    expect(storeTotal(r, "comauto")).toBe(607890);
    expect(storeTotal(r, "bolomey")).toBe(90780);
    expect(r.best.total).toBe(698670);
    expect(r.ahorro).toBe(46450);
  });
  it("sin bisagras", () => {
    const r = run(["bisagra-izq", "bisagra-der"]);
    expect(storeTotal(r, "comauto")).toBe(578930);
    expect(r.best.total).toBe(669710);
  });
  it("radiador amarillo fuera de la compra y pendientes sin sumar", () => {
    const r = run();
    expect(r.porVerificar).toMatchObject([{ partId: "radiador", storeId: "bolomey" }]);
    expect(r.pendientes).toEqual(["parachoques", "deposito"]);
  });
  it("respeta el máximo de tiendas", () => {
    const r = run([], 1);
    expect(r.best.storeIds).toEqual(["comauto"]);
    expect(r.best.uncovered).toEqual(["tapabarro", "electro"]);
  });
  it("aplica IVA una sola vez", () => {
    expect(grossPrice({ price: 1000, priceIncludesVat: false })).toBe(1190);
    expect(grossPrice({ price: 1190, priceIncludesVat: true })).toBe(1190);
  });
});

describe("predicción", () => {
  const history = seedHistory(offers);
  const f = (partId: string, storeId: string) => forecast(history.filter((p) => p.partId === partId && p.storeId === storeId));
  const check = (partId: string, tendencia: string, e1: number[], e3: number[]) => {
    const r = f(partId, "comauto")!;
    expect(r.tendencia).toBe(tendencia);
    expect(r.estimados.map((e) => [e.precio, e.min, e.max])).toEqual([e1, e3]);
  };
  it("sube", () => check("optico-izq", "Subiendo", [118630, 116300, 120960], [122700, 118660, 126730]));
  it("baja", () => check("radiador", "Bajando", [57970, 56790, 59150], [55920, 53870, 57960]));
  it("estable", () => check("capo", "Estable", [115460, 113150, 117770], [115390, 111390, 119390]));
  it("sin historial suficiente", () => expect(f("electro", "bolomey")).toBeNull());
});

describe("lista pegada", () => {
  it("lee cantidades y viñetas", () => {
    expect(parseList("- Capó\n2 x Bisagra capó izquierda\nRadiador x3\n\n1) Manilla puerta;")).toEqual([
      { nombre: "Capó", cantidad: 1 }, { nombre: "Bisagra capó izquierda", cantidad: 2 },
      { nombre: "Radiador", cantidad: 3 }, { nombre: "Manilla puerta", cantidad: 1 },
    ]);
  });
});

describe("piloto", () => {
  it("categoría y nivel", () => {
    const v = vehicles[0];
    expect(categoria(v, 2026).nombre).toBe("Gama vigente");
    expect(categoria({ ...v, anio: 1990 }, 2026).nombre).toBe("Clásico");
    expect(categoria({ ...v, marca: "BMW" }, 2026).nombre).toBe("Gama alta");
    expect(nivel(300).nombre).toBe("Piloto");
    expect(nivel(299).faltan).toBe(1);
  });
});

describe("marcha blanca", () => {
  it("cuenta los días que quedan", () => {
    expect(marchaBlanca("2026-12-16", 3, new Date(2026, 11, 16))).toMatchObject({ dias: 90, avance: 0 });
    expect(marchaBlanca("2026-12-16", 3, new Date(2027, 3, 1))).toMatchObject({ dias: 0, avance: 100 });
  });
});

describe("precios de Repuestos Coroca", () => {
  const coroca = offers.filter((o) => o.storeId === "coroca");
  const midi = { ...vehicles[0], marca: "Foton", modelo: "Midi", anio: 2022 };
  const filtro = coroca.find((o) => o.partId.includes("filtro-aire"))!;
  it("carga los 66 productos sin inventarles historial", () => {
    expect(coroca).toHaveLength(66);
    expect(seedHistory(coroca)).toHaveLength(66);
  });
  it("compatibilidad: otro auto no calza y sin años queda por verificar", () => {
    expect(evaluateCompat(filtro, vehicles[0], "Mecánica").estado).toBe("rojo");
    expect(evaluateCompat(filtro, midi, "Mecánica").estado).toBe("amarillo");
  });
});

describe("carrocerías", () => {
  it("solo las que existen para la marca y modelo", () => {
    expect(carrocerias("Ford", "Ranger")).toEqual(["Camioneta"]);
    expect(carrocerias("Ford", "Otro")).not.toContain("Otra");
    expect(carrocerias("Haval", "")).toEqual(["SUV"]);
    expect(tipoValido({ marca: "Peugeot", modelo: "2008", tipo: "Camioneta" })).toBe("SUV");
    expect(carrocerias("Marca rara", "x")).toHaveLength(5);
  });
});

describe("bajadas de precio", () => {
  const p = (price: number, date: string) => ({ partId: "a", storeId: "s", price, date, origin: "demo" as const });
  it("compara con el registro anterior y no inventa", () => {
    expect(bajada([p(100, "2026-02-01"), p(80, "2026-03-01")], "a", "s")).toEqual({ monto: 20, pct: 20, antes: 100 });
    expect(bajada([p(80, "2026-02-01"), p(100, "2026-03-01")], "a", "s")).toBeNull();
    expect(bajada([p(80, "2026-02-01")], "a", "s")).toBeNull();
  });
});

describe("formulario Súmate", () => {
  const base = { tipo: "tienda" as const, negocio: "Repuestos X", nombre: "Ana", telefono: "9 1234 5678", correo: "", instagram: "https://instagram.com/repx", comuna: "", ofrece: "Repuestos" };
  it("valida lo obligatorio y arma el mensaje sin campos vacíos", () => {
    expect(validarSumate(base)).toEqual({});
    expect(Object.keys(validarSumate({ ...base, negocio: " ", telefono: "12" }))).toEqual(["negocio", "telefono"]);
    const m = mensajeSumate(base);
    expect(m).toContain("Instagram: https://instagram.com/repx");
    expect(m).not.toContain("Correo:");
  });
});

describe("auto de ejemplo", () => {
  const guardado = (v: Vehicle[]) => ({ vehicles: v, items: [listItem("symbol", "capo"), listItem("v1", "capo")] }) as unknown as Saved;
  const propio = { ...vehicles[0], id: "v1", color: "#dc2626" };
  it("nadie parte con un auto cargado", () => expect(iniciales).toEqual([]));
  it("se borra de los navegadores que lo tenían, sin tocar los autos propios", () => {
    const s = sinAutoDeEjemplo(guardado([vehicles[0], propio]));
    expect(s.vehicles).toEqual([propio]);
    expect(s.items.map((i) => i.vehicleId)).toEqual(["v1"]);
  });
  it("si la persona lo personalizó, se conserva", () => {
    const s = guardado([{ ...vehicles[0], color: "#dc2626" }]);
    expect(sinAutoDeEjemplo(s)).toBe(s);
  });
});
