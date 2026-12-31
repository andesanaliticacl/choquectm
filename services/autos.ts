import type { Vehicle } from "@/types";
import { normalizar } from "@/utils/format";

type Tipo = Vehicle["tipo"];
export const TIPOS: Tipo[] = ["Sedán", "Hatchback", "SUV", "Camioneta", "Furgón"];
const S: Tipo = "Sedán", H: Tipo = "Hatchback", U: Tipo = "SUV", C: Tipo = "Camioneta", F: Tipo = "Furgón";

/** Marca → modelo → carrocerías que existen. */
export const AUTOS: Record<string, Record<string, Tipo[]>> = {
  Renault: { Symbol: [S], Clio: [H], Logan: [S], Sandero: [H], Duster: [U], Kangoo: [F], Oroch: [C], Captur: [U], Koleos: [U], Megane: [H, S], Fluence: [S], Kwid: [H], Master: [F] },
  Chevrolet: { Sail: [S, H], Spark: [H], Onix: [H, S], Tracker: [U], "D-Max": [C], N400: [F], Corsa: [H, S], Aveo: [S, H], Optra: [S, H], Cruze: [S, H], Captiva: [U], Groove: [U], Luv: [C], Colorado: [C], Silverado: [C] },
  Toyota: { Yaris: [H, S], Corolla: [S, H], RAV4: [U], Hilux: [C], Hiace: [F], Tercel: [S], "Corolla Cross": [U], "4Runner": [U], "Land Cruiser": [U] },
  Ford: { Fiesta: [H, S], Focus: [H, S], EcoSport: [U], Territory: [U], Ranger: [C], "F-150": [C], Transit: [F] },
  Hyundai: { Accent: [S, H], i10: [H], Elantra: [S], Tucson: [U], "H-1": [F], "Grand i10": [H, S], Getz: [H], Creta: [U], "Santa Fe": [U], Venue: [U], Porter: [C] },
  Kia: { Morning: [H], Rio: [S, H], Cerato: [S, H], Sportage: [U], Frontier: [C], Soluto: [S], Soul: [H], Sonet: [U], Seltos: [U], Sorento: [U], Carnival: [F] },
  Nissan: { V16: [S], Versa: [S], Sentra: [S], Qashqai: [U], Navara: [C], Tiida: [S, H], March: [H], Kicks: [U], "X-Trail": [U], Terrano: [C], NP300: [C] },
  Suzuki: { Swift: [H], Baleno: [H, S], Alto: [H], Vitara: [U], "Grand Vitara": [U], "Grand Nomade": [U], Jimny: [U], Celerio: [H], "S-Presso": [H], Dzire: [S] },
  Peugeot: { "206": [H, S], "208": [H], "301": [S], "2008": [U], Partner: [F], "207": [H, S], "307": [H, S], "308": [H], "3008": [U], "5008": [U], Boxer: [F] },
  Mazda: { "2": [H, S], "3": [S, H], "CX-5": [U], "BT-50": [C], "6": [S], "CX-3": [U], "CX-30": [U], "CX-9": [U] },
  Volkswagen: { Gol: [H, S], Voyage: [S], Polo: [H, S], Golf: [H], Bora: [S], Jetta: [S], Tiguan: [U], "T-Cross": [U], Saveiro: [C], Amarok: [C] },
  Mitsubishi: { L200: [C], Outlander: [U], ASX: [U], Montero: [U], Lancer: [S] },
  Citroën: { C3: [H], C4: [H, S], "C-Elysée": [S], "C3 Aircross": [U], "C4 Cactus": [U], Berlingo: [F] },
  Subaru: { Impreza: [H, S], Forester: [U], XV: [U], Outback: [U], Legacy: [S] },
  Honda: { Civic: [S, H], Accord: [S], City: [S], Fit: [H], "CR-V": [U], "HR-V": [U] },
  SsangYong: { Actyon: [U], "Actyon Sports": [C], Korando: [U], Musso: [C], Rexton: [U], Tivoli: [U] },
  Fiat: { Mobi: [H], Argo: [H], Cronos: [S], Strada: [C], Fiorino: [F] },
  Foton: { Midi: [F, C], Truck: [C], Cargo: [F, C], View: [F], TM3: [C], T3: [C], Tunland: [C] },
  Chery: { IQ: [H], "Arrizo 3": [S], Tiggo: [U], "Tiggo 2": [U], "Tiggo 3": [U], "Tiggo 7": [U], "Tiggo 8": [U] },
  Changan: { CS15: [U], CS35: [U], CX70: [U], CS55: [U], Hunter: [C] },
  MG: { MG3: [H], ZS: [U], ZX: [U], HS: [U] },
  Maxus: { T60: [C], C35: [F], V80: [F], G10: [F], T90: [C] },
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
