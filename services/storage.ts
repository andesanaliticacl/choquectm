/** Guarda en el navegador del usuario (localStorage). Nada se envía a un servidor. */
import type { CatalogPart, ListItem, Offer, Preferences, PricePoint, Vehicle } from "@/types";

export interface Recent { vehicleId: string; q: string }
export interface Solicitud { servicio: string; fecha: string; promos: boolean }
export interface Saved {
  solicitudes?: Solicitud[];
  seguidos?: string[];
  vehicles: Vehicle[]; activeId: string; items: ListItem[]; custom: CatalogPart[];
  prefs: Preferences; offers: Offer[]; history: PricePoint[]; recientes: Recent[];
}
const KEY = "quedeenpana:v1";

export function load(): Saved | null {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return s && Array.isArray(s.vehicles) && Array.isArray(s.items) ? (s as Saved) : null;
  } catch { return null; }
}
export function save(data: Saved): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch { return false; }
}
export const clear = () => { try { localStorage.removeItem(KEY); } catch { /* sin almacenamiento */ } };
