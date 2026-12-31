import { describe, expect, it } from "vitest";
import { catalog, seedHistory, seedOffers } from "@/mock/seed";
import { consejo, esSeguridad } from "@/services/consejo";
import { forecast } from "@/services/priceForecast";

const serie = (precios: number[]) => forecast(precios.map((price, i) => ({ price, date: `2026-${String(i + 1).padStart(2, "0")}-01` })), [3]);

describe("consejo de compra", () => {
  it("dice qué hacer según la tendencia", () => {
    expect(consejo(serie([100, 110, 120, 130, 140, 150]), 6, false).tono).toBe("compra");
    expect(consejo(serie([150, 140, 130, 120, 110, 100]), 6, false).tono).toBe("espera");
    expect(consejo(serie([100, 100, 100, 100, 100, 100]), 6, false).tono).toBe("tranquilo");
  });
  it("no aconseja esperar por una pieza de seguridad", () => {
    expect(consejo(serie([150, 140, 130, 120, 110, 100]), 6, true).tono).toBe("tranquilo");
    expect(esSeguridad({ zona: "Mecánica", nombre: "Pastillas Chery Tiggo 3" })).toBe(true);
  });
  it("con precios reales y sin historial, no adivina", () => {
    const offers = seedOffers(new Date("2026-12-31T12:00:00Z"));
    const reales = seedHistory(offers).filter((h) => h.origin === "colaborador");
    expect(new Set(reales.map((h) => h.partId)).size).toBe(66);
    expect(consejo(forecast(reales.filter((h) => h.partId === reales[0].partId)), 1, false).tono).toBe("sin-datos");
  });
  it("los productos de Mercado Libre llevan enlace y no pisan a los del local", () => {
    const ml = seedOffers().filter((o) => o.url);
    expect(ml).toHaveLength(44);
    expect(ml.every((o) => o.url!.startsWith("https://www.mercadolibre.cl/") && o.partId.startsWith("coroca-ml-") && catalog.some((c) => c.id === o.partId))).toBe(true);
    expect(new Set(ml.map((o) => o.partId)).size).toBe(44);
  });
});
