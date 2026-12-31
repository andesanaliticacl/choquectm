import type { Vehicle } from "@/types";
import { normalizar } from "@/utils/format";

type Tipo = Vehicle["tipo"];
export const TIPOS: Tipo[] = ["Sedán", "Hatchback", "SUV", "Camioneta", "Furgón"];
const S: Tipo = "Sedán", H: Tipo = "Hatchback", U: Tipo = "SUV", C: Tipo = "Camioneta", F: Tipo = "Furgón";

/** Marca → modelo → carrocerías que existen. */
export const AUTOS: Record<string, Record<string, Tipo[]>> = {
  Renault: { Symbol: [S], Clio: [H], Logan: [S], Sandero: [H], Duster: [U], Kangoo: [F], Oroch: [C] },
  Chevrolet: { Sail: [S, H], Spark: [H], Onix: [H, S], Tracker: [U], "D-Max": [C], N400: [F] },
  Toyota: { Yaris: [H, S], Corolla: [S, H], RAV4: [U], Hilux: [C], Hiace: [F] },
  Ford: { Fiesta: [H, S], Focus: [H, S], EcoSport: [U], Territory: [U], Ranger: [C], "F-150": [C], Transit: [F] },
  Hyundai: { Accent: [S, H], i10: [H], Elantra: [S], Tucson: [U], "H-1": [F] },
  Kia: { Morning: [H], Rio: [S, H], Cerato: [S, H], Sportage: [U], Frontier: [C] },
  Nissan: { V16: [S], Versa: [S], Sentra: [S], Qashqai: [U], Navara: [C] },
  Suzuki: { Swift: [H], Baleno: [H, S], Alto: [H], Vitara: [U] },
  Peugeot: { "206": [H, S], "208": [H], "301": [S], "2008": [U], Partner: [F] },
  Mazda: { "2": [H, S], "3": [S, H], "CX-5": [U], "BT-50": [C] },
  Foton: { Midi: [F, C], View: [F], TM3: [C], T3: [C], Tunland: [C] },
  Chery: { IQ: [H], "Arrizo 3": [S], "Tiggo 2": [U], "Tiggo 3": [U], "Tiggo 7": [U] },
  Changan: { CS15: [U], CS35: [U], CX70: [U], Hunter: [C] },
  MG: { MG3: [H], ZS: [U], HS: [U] },
  Maxus: { T60: [C], C35: [F], V80: [F] },
  JAC: { S2: [U], S3: [U], S5: [U], JS2: [U], JS3: [U], JS6: [U], T8: [C], Refine: [F] },
  "Great Wall": { Deer: [C], Safe: [U], Socool: [C], "Wingle 5": [C] },
  Haval: { H2: [U] },
  Dongfeng: { "Cargo Van": [F] },
  FAW: { T80: [C] },
};

const find = <T>(obj: Record<string, T>, key: string) => Object.entries(obj).find(([k]) => normalizar(k) === normalizar(key.trim()))?.[1];

/** Carrocerías posibles. Si la marca o el modelo no se conocen, no se restringe de más. */
export function carrocerias(marca: string, modelo: string): Tipo[] {
  const modelos = find(AUTOS, marca);
  if (!modelos) return TIPOS;
  return find(modelos, modelo) ?? TIPOS.filter((t) => Object.values(modelos).some((l) => l.includes(t)));
}
export const tipoValido = (v: Pick<Vehicle, "marca" | "modelo" | "tipo">): Tipo => {
  const ok = carrocerias(v.marca, v.modelo);
  return ok.includes(v.tipo) ? v.tipo : ok[0];
};
