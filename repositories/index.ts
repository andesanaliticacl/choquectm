import { HAS_DATABASE } from "@/config/data";
import type { Repositories } from "./types";

export type { Repositories } from "./types";

/** El import dinámico evita cargar el cliente de Supabase en modo mock. */
export async function getRepositories(): Promise<Repositories> {
  if (HAS_DATABASE) return (await import("@/supabase/repositories")).createSupabaseRepositories();
  return (await import("@/mock/repositories")).createMockRepositories();
}
