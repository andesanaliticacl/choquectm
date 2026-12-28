import type { ListItem, Offer, Preferences, PricePoint, QuoteRequest, Store, Vehicle } from "@/types";
import * as seed from "@/mock/seed";

/** Interfaces async para poder cambiar a Supabase sin tocar la UI. */
export interface Repository<T> { list(): Promise<T[]>; saveAll(items: T[]): Promise<void> }
export type VehicleRepository = Repository<Vehicle>;
export type PartRepository = Repository<ListItem>;
export type StoreRepository = Repository<Store>;
export interface QuoteRepository { offers: Repository<Offer>; requests: Repository<QuoteRequest> }
export type PriceHistoryRepository = Repository<PricePoint>;
export interface PreferencesRepository { get(): Promise<Preferences>; save(p: Preferences): Promise<void> }

function memory<T>(initial: T[]): Repository<T> {
  let data = initial;
  return { list: async () => data, saveAll: async (items) => { data = items; } };
}

export function createRepositories() {
  if ((process.env.NEXT_PUBLIC_DATA_SOURCE ?? "mock") !== "mock") throw new Error("Solo existe la fuente de datos mock.");
  const offers = seed.seedOffers();
  let prefs = seed.preferences;
  return {
    vehicles: memory(seed.vehicles) as VehicleRepository,
    parts: memory(seed.templates["Choque frontal"].map((id) => seed.listItem("symbol", id))) as PartRepository,
    stores: memory(seed.stores) as StoreRepository,
    quotes: { offers: memory(offers), requests: memory(seed.seedRequests()) } as QuoteRepository,
    history: memory(seed.seedHistory(offers)) as PriceHistoryRepository,
    preferences: { get: async () => prefs, save: async (p) => { prefs = p; } } as PreferencesRepository,
  };
}
