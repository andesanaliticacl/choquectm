import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.resetModules(); });

describe("envío a Supabase", () => {
  it("sin configurar no llama a nadie", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    const f = vi.fn(); vi.stubGlobal("fetch", f);
    const { insertar } = await import("@/services/backend");
    expect(await insertar("solicitudes", {})).toBe(false);
    expect(f).not.toHaveBeenCalled();
  });
  it("configurado inserta en la tabla y avisa si falla", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://demo.supabase.co/");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "clave-publica");
    const f = vi.fn().mockResolvedValueOnce({ ok: true }).mockRejectedValueOnce(new Error("sin red"));
    vi.stubGlobal("fetch", f);
    const { insertar } = await import("@/services/backend");
    expect(await insertar("pilotos", { nombre: "a" })).toBe(true);
    expect(f.mock.calls[0][0]).toBe("https://demo.supabase.co/rest/v1/pilotos");
    expect(await insertar("pilotos", {})).toBe(false);
  });
});
