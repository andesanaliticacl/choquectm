import { describe, expect, it } from "vitest";
import { sugerirAutos } from "@/services/escribirAuto";

const uno = (t: string) => { const a = sugerirAutos(t, 2026)[0]; return a && `${a.marca} ${a.modelo} ${a.anio}`; };

describe("escribir el auto", () => {
  it("entiende lo que uno escribe", () => {
    expect(uno("foton midi 2019")).toBe("Foton Midi 2019");
    expect(uno("2018 Tiggo 3")).toBe("Chery Tiggo 3 2018");
    expect(uno("cx5 2017")).toBe("Mazda CX-5 2017");
    expect(uno("f150 2020")).toBe("Ford F-150 2020");
    expect(uno("great wall wingle 2015")).toBe("Great Wall Wingle 5 2015");
    expect(uno("yaris")).toBe("Toyota Yaris null");
  });
  it("no confunde el Peugeot 2008 con el año", () => {
    expect(uno("peugeot 2008 2019")).toBe("Peugeot 2008 2019");
    expect(uno("peugeot 208 2008")).toBe("Peugeot 208 2008");
  });
  it("sugiere mientras se escribe el año y no inventa autos", () => {
    expect(["yaris 2", "yaris 20", "yaris 201"].map(uno)).toEqual(Array(3).fill("Toyota Yaris null"));
    expect(sugerirAutos("nave espacial 2020", 2026)).toEqual([]);
    expect(sugerirAutos("yaris 2090", 2026)).toEqual([]);
    expect(sugerirAutos("2019", 2026).every((a) => a.anio === null)).toBe(true);
  });
});
