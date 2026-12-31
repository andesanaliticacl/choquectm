import { AUTOS, carrocerias } from "@/services/autos";
import { normalizar } from "@/utils/format";
import type { Vehicle } from "@/types";

/** Lo único que la app recibe de una consulta por patente. Nunca el dueño ni su RUT. */
export interface DatosPatente { marca: string; modelo: string; anio: number; version: string; motor?: string; color?: string; tipo?: Vehicle["tipo"]; vin?: string }

export const limpiarPatente = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, "");
/** Formatos chilenos de auto: AA1234 y ABCD12. */
export const patenteValida = (s: string) => /^([A-Z]{2}\d{4}|[A-Z]{4}\d{2})$/.test(limpiarPatente(s));

const titulo = (s: string) => s.toLowerCase().replace(/(^|\s)\S/g, (l) => l.toUpperCase());
const junto = (s: string) => ` ${normalizar(s).replace(/[^a-z0-9]+/g, " ").trim()} `;

const TIPO: [RegExp, Vehicle["tipo"]][] = [[/suv|todo ?terreno|jeep/, "SUV"], [/sedan/, "Sedán"], [/hatch/, "Hatchback"], [/camioneta|pick ?up/, "Camioneta"], [/furgon|minibus|van\b/, "Furgón"]];
/** Mismos colores que ofrece el creador de autos. Si no hay uno parecido, no se adivina. */
const COLOR: [RegExp, string][] = [[/plat/, "#b8c2cc"], [/blanc/, "#f8fafc"], [/negr/, "#334155"], [/gris|grafito/, "#64748b"], [/roj/, "#dc2626"], [/azul/, "#2563eb"], [/verde/, "#15803d"], [/amarill/, "#ffc712"]];
const segun = <T>(tabla: [RegExp, T][], texto: unknown) => tabla.find(([r]) => r.test(normalizar(String(texto ?? ""))))?.[1];

/** GetAPI anida marca y modelo, y repite la marca en el modelo ("FORD TERRITORY"). Se pasa al formato simple. */
export function desdeGetApi(data: unknown): Record<string, unknown> {
  const d = (data ?? {}) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  const make = String(d.model?.brand?.name ?? "").trim(), nombre = String(d.model?.name ?? "").trim();
  const model = make && normalizar(nombre).startsWith(`${normalizar(make)} `) ? nombre.slice(make.length).trim() : nombre;
  const cc = /^\d{3,5}$/.test(String(d.engine ?? "")) ? (Number(d.engine) / 1000).toFixed(1) : "";
  return { make, model, year: d.year, version: d.version, motor: [cc, d.fuel && String(d.fuel).toLowerCase()].filter(Boolean).join(" "), color: d.color, type: d.model?.typeVehicle?.name, vin: d.vinNumber };
}

/** Convierte la respuesta del registro a los nombres que usa la app, copiando solo los campos del auto. */
export function leerVehiculo(data: unknown): DatosPatente | null {
  const d = (data ?? {}) as Record<string, unknown>;
  const make = String(d.make ?? "").trim(), model = String(d.model ?? "").trim(), anio = Number(d.year);
  if (!make || !model || !Number.isInteger(anio) || anio < 1950) return null;
  const marca = Object.keys(AUTOS).find((m) => normalizar(m) === normalizar(make)) ?? titulo(make);
  // El modelo que aparezca primero y, si empatan, el más largo: "MIDI CARGO" es Midi y "TIGGO 3 PRO" es Tiggo 3.
  const donde = (m: string) => junto(model).indexOf(junto(m));
  const conocido = Object.keys(AUTOS[marca] ?? {}).filter((m) => donde(m) >= 0).sort((a, b) => donde(a) - donde(b) || b.length - a.length)[0];
  const modelo = conocido ?? titulo(model);
  const tipos = carrocerias(marca, modelo);
  const dicho = segun(TIPO, d.type);
  const tipo = dicho && tipos.includes(dicho) ? dicho : conocido && tipos.length === 1 ? tipos[0] : undefined;
  const color = segun(COLOR, d.color), motor = String(d.motor ?? "").trim();
  const vin = String(d.vin ?? d.chassis ?? "").toUpperCase();
  return { marca, modelo, anio, version: String(d.version ?? "").trim() || (conocido ? titulo(model) : ""),
    ...(motor ? { motor } : {}), ...(color ? { color } : {}), ...(tipo ? { tipo } : {}), ...(/^[A-HJ-NPR-Z0-9]{17}$/.test(vin) ? { vin } : {}) };
}
