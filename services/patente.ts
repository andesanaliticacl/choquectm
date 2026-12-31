import { AUTOS, carrocerias } from "@/services/autos";
import { normalizar } from "@/utils/format";
import type { Vehicle } from "@/types";

/** Lo único que la app recibe de una consulta por patente. Nunca el dueño ni su RUT. */
export interface DatosPatente { marca: string; modelo: string; anio: number; version: string; tipo?: Vehicle["tipo"]; vin?: string }

export const limpiarPatente = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, "");
/** Formatos chilenos de auto: AA1234 y ABCD12. */
export const patenteValida = (s: string) => /^([A-Z]{2}\d{4}|[A-Z]{4}\d{2})$/.test(limpiarPatente(s));

const titulo = (s: string) => s.toLowerCase().replace(/(^|\s)\S/g, (l) => l.toUpperCase());
const junto = (s: string) => ` ${normalizar(s).replace(/[^a-z0-9]+/g, " ").trim()} `;

/** Convierte la respuesta del registro a los nombres que usa la app, copiando solo los campos del auto. */
export function leerVehiculo(data: unknown): DatosPatente | null {
  const d = (data ?? {}) as Record<string, unknown>;
  const make = String(d.make ?? "").trim(), model = String(d.model ?? "").trim(), anio = Number(d.year);
  if (!make || !model || !Number.isInteger(anio) || anio < 1950) return null;
  const marca = Object.keys(AUTOS).find((m) => normalizar(m) === normalizar(make)) ?? titulo(make);
  // El modelo más largo que aparezca completo: "TIGGO 3 PRO" es Tiggo 3.
  const conocido = Object.keys(AUTOS[marca] ?? {}).sort((a, b) => b.length - a.length).find((m) => junto(model).includes(junto(m)));
  const modelo = conocido ?? titulo(model);
  const tipos = carrocerias(marca, modelo);
  const vin = String(d.vin ?? d.chassis ?? "").toUpperCase();
  return { marca, modelo, anio, version: conocido ? titulo(model) : "", ...(conocido && tipos.length === 1 ? { tipo: tipos[0] } : {}), ...(/^[A-HJ-NPR-Z0-9]{17}$/.test(vin) ? { vin } : {}) };
}
