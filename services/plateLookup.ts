import type { Vehicle } from "@/types";

export type PlateLookupResult =
  | { found: true; vehicle: Partial<Pick<Vehicle, "make" | "model" | "year" | "version" | "phase" | "engine" | "vin">> }
  | { found: false };

/** Punto de conexión para un proveedor de datos por patente. */
export interface PlateLookupService {
  /** `plate` llega normalizada (BBCD32). */
  lookup(plate: string): Promise<PlateLookupResult>;
}

/** Sin proveedor todavía: nunca encuentra, y la persona completa los datos a mano. */
export const plateLookup: PlateLookupService = {
  lookup: async () => ({ found: false }),
};
