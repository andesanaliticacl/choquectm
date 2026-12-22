import type { CompatStatus, Fitment, Side, Vehicle } from "@/types";

export interface Compatibility {
  status: CompatStatus;
  reason: string;
}

type VehicleFacts = Pick<Vehicle, "make" | "model" | "year" | "phase" | "engine"> & { id?: string };

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
const includes = (list: string[], value: string) => list.some((x) => same(x, value));

/**
 * Primero busca una contradicción (rojo), luego datos faltantes (ámbar).
 * Solo es verde cuando no queda nada por saber.
 */
export function checkCompatibility(vehicle: VehicleFacts, fitment: Fitment, partSide?: Side): Compatibility {
  const car = `${vehicle.model} ${vehicle.year}`;
  const no = (reason: string): Compatibility => ({ status: "INCOMPATIBLE", reason });
  const doubts: string[] = [];

  if (partSide && fitment.side && partSide !== fitment.side) {
    return no(`Ojo: es del lado ${fitment.side} y necesitas el ${partSide}.`);
  }
  if (fitment.confirmedVehicleId) {
    return vehicle.id === fitment.confirmedVehicleId
      ? { status: "COMPATIBLE", reason: `La tienda confirmó que sirve para tu ${car}.` }
      : { status: "VERIFY", reason: "La tienda lo confirmó para otro de tus autos. Pregunta por este." };
  }

  if (fitment.make && !same(fitment.make, vehicle.make)) return no(`Es para ${fitment.make}. Tu nave es ${vehicle.make}.`);
  if (fitment.model && !same(fitment.model, vehicle.model)) return no(`Es para ${fitment.model}. Tu nave es ${vehicle.model}.`);
  if (!fitment.make || !fitment.model) doubts.push("No sabemos para qué modelo es.");

  const { years, phases, engines, quotedForYears, quotedForEngines } = fitment;

  if (years && years !== "ANY") {
    if (vehicle.year < years.from || vehicle.year > years.to) {
      return no(`Ojo: es del ${years.from}–${years.to}. Tu nave es ${vehicle.year}. No calza, pana.`);
    }
  } else if (!years) {
    if (!quotedForYears?.length) doubts.push("Falta confirmar el año.");
    else if (!quotedForYears.includes(vehicle.year)) {
      doubts.push(`Cotizado para ${quotedForYears.join(", ")}. Verificar si sirve para ${vehicle.year}.`);
    }
  }

  if (Array.isArray(phases)) {
    if (!vehicle.phase) doubts.push("Falta saber la fase de tu auto.");
    else if (!includes(phases, vehicle.phase)) return no(`Es para ${phases.join(" o ")}. Tu nave es ${vehicle.phase}.`);
  } else if (!phases) doubts.push("Falta confirmar la fase.");

  if (Array.isArray(engines)) {
    if (!vehicle.engine) doubts.push("Falta saber el motor de tu auto.");
    else if (!includes(engines, vehicle.engine)) return no(`Es para motor ${engines.join(" o ")}. El tuyo es ${vehicle.engine}.`);
  } else if (!engines) {
    if (!quotedForEngines?.length) doubts.push("Falta confirmar el motor.");
    else if (!vehicle.engine) doubts.push(`Cotizado para motor ${quotedForEngines.join(", ")}. Falta saber el motor de tu auto.`);
    else if (!includes(quotedForEngines, vehicle.engine)) {
      doubts.push(`Cotizado para motor ${quotedForEngines.join(", ")}. Verificar compatibilidad con ${vehicle.engine}.`);
    }
  }

  if (partSide && !fitment.side) doubts.push("Falta confirmar el lado.");

  return doubts.length
    ? { status: "VERIFY", reason: doubts.join(" ") }
    : { status: "COMPATIBLE", reason: `Sirve para tu ${car}.` };
}
