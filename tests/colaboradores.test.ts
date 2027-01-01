import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CATEGORIAS } from "@/components/categorias";
import { COLABORADORES, CONTACTO, destino, NEGOCIO_WHATSAPP, TALLERES, waLink } from "@/config";

it.each(CATEGORIAS)("la categoría $zona tiene su foto", (c) => expect(existsSync(`public${c.foto}`)).toBe(true));

it("el WhatsApp que se muestra es el mismo que se abre", () => {
  expect(NEGOCIO_WHATSAPP).toBe(CONTACTO.whatsapp.replace(/\D/g, ""));
  expect(waLink("Hola")).toBe("https://wa.me/56922372677?text=Hola");
});
it("se puede elegir a Garage Roberto Espinoza como taller", () => expect(TALLERES.map((t) => t.id)).toContain("garage-re"));

describe("páginas de colaboradores", () => {
  it.each(COLABORADORES)("$nombre tiene lo necesario para su página", (c) => {
    expect(c.id).toMatch(/^[a-z0-9-]+$/);
    expect(c.color).toMatch(/^#[0-9a-f]{6}$/);
    expect(c.hace.length).toBeGreaterThan(0);
    expect(existsSync(`public${c.logo}`)).toBe(true);
    if (c.foto) expect(existsSync(`public${c.foto}`)).toBe(true);
    for (const t of c.ventas) expect(t.replace(/\D/g, "")).toMatch(/^56\d{9}$/);
    expect(destino(c)?.url).toMatch(/^https:\/\//);
  });
  it("lleva a su web si existe; si no, a Mercado Libre o Instagram", () => {
    const [coroca, garage] = COLABORADORES;
    expect(destino(coroca)?.nombre).toBe("su Mercado Libre");
    expect(destino(garage)).toEqual({ nombre: "su página", url: garage.web });
    expect(destino({ ...garage, web: "" })?.nombre).toBe("su Instagram");
    expect(destino({ ...garage, web: "", instagram: "" })).toBeNull();
  });
});
