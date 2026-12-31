import { afterEach, describe, expect, it, vi } from "vitest";
import { GET, POST } from "@/app/api/patente/route";
import { leerVehiculo, patenteValida } from "@/services/patente";

const foton = { plate: "GPDD74", make: "FOTON", model: "MIDI CARGO 1.3", year: 2019, engine: "H1", owner: { fullname: "NOMBRE PRIVADO", documentNumber: "1-9" } };
const pedir = (patente: string, ip = "1.1.1.1") => POST(new Request("http://localhost/api/patente", { method: "POST", headers: { "x-forwarded-for": ip }, body: JSON.stringify({ patente }) }));
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe("patente", () => {
  it("acepta los dos formatos chilenos", () => {
    expect(["BB-CD 32", "bbcd32", "AB1234"].every(patenteValida)).toBe(true);
    expect(["", "ABC123", "../../x", "ABCD123"].some(patenteValida)).toBe(false);
  });
  it("traduce marca y modelo a los de la app", () => {
    expect(leerVehiculo(foton)).toEqual({ marca: "Foton", modelo: "Midi", anio: 2019, version: "Midi Cargo 1.3" });
    expect(leerVehiculo({ make: "CHERY", model: "TIGGO 3 PRO", year: 2020 })).toMatchObject({ modelo: "Tiggo 3", tipo: "SUV" });
    expect(leerVehiculo({ make: "SUBARU", model: "WRX", year: 2014 })).toEqual({ marca: "Subaru", modelo: "Wrx", anio: 2014, version: "" });
    expect(leerVehiculo("")).toBeNull();
  });
  it("sin clave queda apagada y no consulta a nadie", async () => {
    vi.stubEnv("BOOSTR_API_KEY", ""); const f = vi.fn(); vi.stubGlobal("fetch", f);
    expect(await (await GET()).json()).toEqual({ activo: false });
    expect((await pedir("GPDD74")).status).toBe(503);
    expect(f).not.toHaveBeenCalled();
  });
  it("nunca devuelve al dueño y frena el abuso", async () => {
    vi.stubEnv("BOOSTR_API_KEY", "prueba");
    const f = vi.fn(async (_url: string) => Response.json({ status: "success", data: foton })); vi.stubGlobal("fetch", f);
    const r = await pedir("GP-DD 74", "2.2.2.2");
    expect(r.status).toBe(200);
    expect(await r.text()).not.toMatch(/PRIVADO|owner|1-9/);
    expect(f.mock.calls[0][0]).toBe("https://api.boostr.cl/vehicle/GPDD74.json");
    for (let n = 0; n < 4; n++) await pedir("GPDD74", "2.2.2.2");
    expect((await pedir("GPDD74", "2.2.2.2")).status).toBe(429);
    expect((await pedir("mala", "3.3.3.3")).status).toBe(400);
  });
});
