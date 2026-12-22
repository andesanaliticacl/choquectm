import type { Repositories } from "@/repositories/types";
import type { ListItem, Offer, Order } from "@/types";
import { seedHistory, seedLists, seedOffers, seedParts, seedPreferences, seedReminders, seedStores, seedVehicles } from "./seed";

/** En memoria: cada recarga vuelve al seed. */
export function createMockRepositories(): Repositories {
  const vehicles = new Map(seedVehicles.map((v) => [v.id, v]));
  const offers = new Map<string, Offer>(seedOffers.map((o) => [o.id, o]));
  const reminders = new Map(seedReminders().map((r) => [r.id, r]));
  const lists: Record<string, ListItem[]> = { ...seedLists };
  const orders: Order[] = [];
  let preferences = seedPreferences;

  return {
    vehicles: {
      list: async () => [...vehicles.values()],
      save: async (v) => void vehicles.set(v.id, v),
      remove: async (id) => {
        vehicles.delete(id);
        delete lists[id];
        for (const r of reminders.values()) if (r.vehicleId === id) reminders.delete(r.id);
      },
      history: async () => seedHistory,
    },
    products: { listParts: async () => seedParts },
    stores: { list: async () => seedStores },
    quotes: {
      listOffers: async () => [...offers.values()],
      addManualOffer: async (o) => void offers.set(o.id, o),
      removeManualOffer: async (id) => void offers.delete(id),
      lists: async () => ({ ...lists }),
      saveList: async (id, items) => void (lists[id] = items),
    },
    orders: { list: async () => [...orders], create: async (o) => void orders.unshift(o) },
    reminders: {
      list: async () => [...reminders.values()],
      save: async (list) => list.forEach((r) => reminders.set(r.id, r)),
    },
    preferences: { get: async () => preferences, save: async (p) => void (preferences = p) },
  };
}
