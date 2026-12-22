import { HAS_DATABASE } from "@/config/data";
import type { Repositories } from "./types";

export type { Repositories } from "./types";

/** "llena" y "vacia" son para mostrar la página: viven en memoria y nunca tocan los datos guardados. */
export type Mode = "real" | "llena" | "vacia";

/** El import dinámico evita cargar el cliente de Supabase en modo mock. */
export async function getRepositories(mode: Mode = "real"): Promise<Repositories> {
  if (mode !== "real") {
    const [{ createMockRepositories }, { demoPerson, emptyPerson }] = await Promise.all([import("@/mock/repositories"), import("@/mock/demo")]);
    return createMockRepositories(mode === "llena" ? demoPerson() : emptyPerson());
  }
  if (HAS_DATABASE) return (await import("@/supabase/repositories")).createSupabaseRepositories();
  return (await import("@/mock/repositories")).createMockRepositories();
}
