import { describe, expect, it } from "vitest";
import { seedParts, seedVehicles } from "@/mock/seed";
import { checkCompatibility } from "@/services/compatibility";
import { completeReminder, defaultReminders, healthScore, reminderState } from "@/services/reminders";
import { quoteRequestMessage, whatsappUrl } from "@/services/messages";
import { completos, finalPrice, formatCLP, parseCLP } from "@/utils/money";
import { formatPlate, isValidPlate } from "@/utils/plate";
import { isValidVin, suggestYearFromVin } from "@/utils/vin";
import type { Fitment } from "@/types";

const car = seedVehicles[0]!;
const full: Fitment = { make: "Renault", model: "Symbol", years: { from: 2018, to: 2020 }, phases: ["Fase II"], engines: ["K7M"], side: "izquierdo" };
const status = (f: Fitment, v = car) => checkCompatibility(v, f, "izquierdo").status;

describe("dinero", () => {
  it("aplica el IVA una sola vez", () => {
    expect(finalPrice(100_000, false)).toBe(119_000);
    expect(finalPrice(119_000, true)).toBe(119_000);
  });
  it("formatea y lee CLP", () => {
    expect([formatCLP(116_600), formatCLP(0), formatCLP(1_234_567), formatCLP(-500)]).toEqual(["$116.600", "$0", "$1.234.567", "-$500"]);
    expect([parseCLP("$116.600"), parseCLP("")]).toEqual([116_600, undefined]);
  });
  it("cuenta completos hacia abajo", () => expect(completos(46_450)).toBe(15));
});

describe("compatibilidad", () => {
  it("es verde solo con todo confirmado", () => expect(status(full)).toBe("COMPATIBLE"));
  it.each<[string, Fitment]>([
    ["marca", { ...full, make: "Kia" }], ["modelo", { ...full, model: "Logan" }], ["año", { ...full, years: { from: 2014, to: 2017 } }],
    ["fase", { ...full, phases: ["Fase I"] }], ["motor", { ...full, engines: ["K9K"] }], ["lado", { ...full, side: "derecho" }],
  ])("es rojo si no calza: %s", (_, f) => expect(status(f)).toBe("INCOMPATIBLE"));
  it.each(["make", "model", "years", "phases", "engines", "side"] as const)("es ámbar si falta: %s", (key) =>
    expect(status({ ...full, [key]: undefined })).toBe("VERIFY"));
  it("es ámbar si falta el motor o la fase del auto", () => {
    expect(status(full, { ...car, engine: undefined })).toBe("VERIFY");
    expect(status(full, { ...car, phase: undefined })).toBe("VERIFY");
  });
  it("una contradicción pesa más que un dato faltante", () =>
    expect(status({ ...full, engines: undefined, phases: ["Fase I"] })).toBe("INCOMPATIBLE"));
  it("explica el óptico de otra fase", () => {
    const f1 = seedParts.find((p) => p.id === "optico-izq-f1")!;
    expect(checkCompatibility(car, f1.fitment!, f1.side).reason).toBe("Ojo: es del 2014–2017. Tu nave es 2018. No calza, pana.");
  });
  it("una confirmación manual vale solo para ese auto", () => {
    expect(status({ confirmedVehicleId: car.id })).toBe("COMPATIBLE");
    expect(status({ confirmedVehicleId: "otro" })).toBe("VERIFY");
  });
});

describe("patente y VIN", () => {
  it("valida y normaliza patentes", () => {
    for (const p of ["BBCD32", "bb-cd 32", "HY·FL·32", "AB1234", "ab.12-34"]) expect(isValidPlate(p), p).toBe(true);
    for (const p of ["", "BBCD3", "ABCD12", "A12345", "BBCD321"]) expect(isValidPlate(p), p).toBe(false);
    expect([formatPlate("bbcd32"), formatPlate("ab1234")]).toEqual(["BB-CD 32", "AB-1234"]);
  });
  it("valida el VIN y sugiere el año más reciente posible", () => {
    expect(isValidVin("8A14SRBE4JL123456")).toBe(true);
    expect(isValidVin("8A14SRBE4JL12345O")).toBe(false);
    expect(suggestYearFromVin("8A14SRBE4JL123456", 2026)).toBe(2018);
    expect(suggestYearFromVin("8A14SRBE4VL123456", 2026)).toBe(2027);
    expect(suggestYearFromVin("8A14SRBE4WL123456", 2026)).toBe(1998);
    expect(suggestYearFromVin("123", 2026)).toBeUndefined();
  });
});

describe("recordatorios y salud", () => {
  const today = "2026-12-22";
  const all = defaultReminders("symbol", today);
  const permiso = all[0]!;
  const mantencion = all.find((r) => r.kind === "mantencion")!;

  it("propone el próximo 31 de marzo", () => expect(permiso.dueDate).toBe("2027-03-31"));
  it("clasifica por fecha y kilometraje", () => {
    expect(reminderState(permiso, {}, today).status).toBe("ok");
    expect(reminderState(permiso, {}, "2027-03-10").status).toBe("soon");
    expect(reminderState(permiso, {}, "2027-04-01").status).toBe("overdue");
    expect(reminderState(mantencion, {}, today).status).toBe("unknown");
    expect(reminderState({ ...mantencion, lastKm: 50_000 }, { mileageKm: 59_500 }, today).status).toBe("soon");
    expect(reminderState({ ...mantencion, lastKm: 50_000 }, { mileageKm: 61_000 }, today).status).toBe("overdue");
  });
  it("la salud baja al vencer y sube al completar", () => {
    const base = healthScore(all, {}, today);
    expect(base).toBe(75);
    expect(healthScore(all, {}, "2027-04-01")).toBeLessThan(base);
    const revision = all.find((r) => r.kind === "revision")!;
    expect(healthScore(all.map((r) => (r === revision ? completeReminder(r, {}, today) : r)), {}, today)).toBeGreaterThan(base);
  });
  it("renueva el permiso sin saltarse un año", () => {
    expect(completeReminder(permiso, {}, today).dueDate).toBe("2028-03-31");
    expect(completeReminder({ ...permiso, dueDate: "2026-03-31" }, {}, today).dueDate).toBe("2027-03-31");
    expect(completeReminder(permiso, {}, "2027-03-31").dueDate).toBe("2028-03-31");
  });
});

describe("mensaje para las tiendas", () => {
  const text = quoteRequestMessage(car, [{ partId: "optico-izq", quantity: 2, note: "", required: true }], seedParts);
  it("incluye auto, cantidades, lado y lo que hay que responder", () => {
    for (const s of ["Renault Symbol", "2018", "Fase II", "motor K7M", "BB-CD 32", "2 x Óptico izquierdo", "stock", "IVA", "despacho"]) expect(text).toContain(s);
  });
  it("codifica el enlace de WhatsApp", () =>
    expect(new URL(whatsappUrl(text, "56223470640")).searchParams.get("text")).toBe(text));
});
