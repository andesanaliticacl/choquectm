/** Cliente inventado para mostrar la página a futuros partners. Nada de esto se guarda. */
import { defaultReminders } from "@/services/reminders";
import { optimize } from "@/services/optimizer";
import type { HistoryEntry, ListItem, Order, Preferences, Reminder, Vehicle } from "@/types";
import { toISODate, today } from "@/utils/dates";
import { DEFAULT_WORKSHOP, seedOffers, seedParts, seedPreferences, seedStores } from "./seed";

export interface PersonalData {
  vehicles: Vehicle[];
  lists: Record<string, ListItem[]>;
  orders: Order[];
  reminders: Reminder[];
  preferences: Preferences;
  history: HistoryEntry[];
}

const blank: Preferences = { ...seedPreferences, name: "", comuna: "" };

export const emptyPerson = (): PersonalData => ({ vehicles: [], lists: {}, orders: [], reminders: [], preferences: blank, history: [] });

const inDays = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return toISODate(d); };
const list = (...ids: string[]): ListItem[] => ids.map((partId) => ({ partId, quantity: 1, note: seedParts.find((p) => p.id === partId)?.defaultNote ?? "", required: true }));

export function demoPerson(): PersonalData {
  const symbol: Vehicle = {
    id: "demo-symbol", plate: "BBCD32", make: "Renault", model: "Symbol", version: "Zen 1.6", year: 2018, phase: "Fase II", engine: "K7M",
    color: "#D13438", mileageKm: 84_300, workshop: DEFAULT_WORKSHOP,
  };
  const yaris: Vehicle = {
    id: "demo-yaris", plate: "FFGH45", make: "Toyota", model: "Yaris", version: "Sedán", year: 2016, engine: "1.5",
    color: "#2F6FD0", mileageKm: 121_500, workshop: DEFAULT_WORKSHOP,
  };
  // El pedido sale del mismo cálculo que usa la tienda, así el total y el ahorro cuadran.
  const { best, savings } = optimize({ vehicle: symbol, items: list("optico-izq", "optico-der"), parts: seedParts, offers: seedOffers, stores: seedStores, maxStores: 2 });
  const order: Order = {
    id: "demo-pedido", vehicleId: symbol.id, createdAt: inDays(-12), delivery: "taller", total: best.total, savings,
    lines: best.lines.map((l) => ({ partId: l.part.id, partName: l.part.name, storeId: l.store.id, quantity: l.quantity, unitPrice: l.unitPrice, code: l.offer.code })),
  };
  const detail: Partial<Record<Reminder["kind"], Partial<Reminder>>> = {
    revision: { dueDate: inDays(20) }, mantencion: { lastKm: 75_000 }, aceite: { enabled: true, lastKm: 80_000 },
  };
  return {
    vehicles: [symbol, yaris],
    lists: { [symbol.id]: list("capo", "chapa", "mascara", "frontal", "tapabarro-izq", "radiador", "condensador"), [yaris.id]: list("kit-mantencion") },
    orders: [order],
    reminders: [...defaultReminders(symbol.id, today()).map((r) => ({ ...r, ...detail[r.kind] })), ...defaultReminders(yaris.id, today())],
    preferences: { ...blank, name: "Camila", comuna: "Santiago" },
    history: [],
  };
}
