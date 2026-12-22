"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { HistoryEntry, ListItem, Offer, Order, Part, Preferences, Reminder, Store, Vehicle } from "@/types";
import { getRepositories, type Mode, type Repositories } from "@/repositories";
import { optimize, type OptimizerResult } from "@/services/optimizer";
import { defaultReminders } from "@/services/reminders";
import { today } from "@/utils/dates";
import { normalizePlate } from "@/utils/plate";
import { createSaveQueue } from "@/utils/save-queue";

interface Data {
  vehicles: Vehicle[];
  activeId?: string;
  parts: Part[];
  stores: Store[];
  offers: Offer[];
  lists: Record<string, ListItem[]>;
  orders: Order[];
  reminders: Reminder[];
  preferences: Preferences;
  history: HistoryEntry[];
}

export interface AppState extends Data {
  vehicle: Vehicle | undefined;
  /** Lista del auto activo */
  items: ListItem[];
  /** Recordatorios del auto activo */
  vehicleReminders: Reminder[];
  result: OptimizerResult | null;
  saveVehicle(v: Omit<Vehicle, "id"> & { id?: string }): string;
  removeVehicle(id: string): void;
  setActive(id: string): void;
  addParts(partIds: readonly string[]): void;
  updateItem(partId: string, patch: Partial<ListItem>): void;
  removeItem(partId: string): void;
  restoreItem(item: ListItem, index: number): void;
  addManualOffer(o: Omit<Offer, "id" | "isManual">): void;
  removeManualOffer(id: string): void;
  createOrder(delivery: Order["delivery"]): string | null;
  saveReminder(r: Reminder): void;
  savePreferences(p: Preferences): void;
  /** Borra todo lo guardado de esta persona. No existe si los datos viven en memoria. */
  eraseMyData?: () => Promise<void>;
}

type Status = { kind: "loading" } | { kind: "error"; retry: () => void } | { kind: "ready"; state: AppState };

const Ctx = createContext<Status>({ kind: "loading" });
const SaveErrorCtx = createContext(false);
export type { Mode };
const DemoCtx = createContext<{ mode: Mode; setMode: (m: Mode) => void }>({ mode: "real", setMode: () => {} });

async function loadAll(repos: Repositories): Promise<Data> {
  const [vehicles, history, parts, stores, offers, lists, orders, reminders, preferences] = await Promise.all([
    repos.vehicles.list(), repos.vehicles.history(), repos.products.listParts(), repos.stores.list(), repos.quotes.listOffers(),
    repos.quotes.lists(), repos.orders.list(), repos.reminders.list(), repos.preferences.get(),
  ]);
  return { vehicles, activeId: vehicles[0]?.id, history, parts, stores, offers, lists, orders, reminders, preferences };
}

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [repos, setRepos] = useState<Repositories | null>(null);
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [enqueue] = useState(createSaveQueue);
  const [attempt, setAttempt] = useState(0);
  const [mode, setModeState] = useState<Mode>("real");

  useEffect(() => {
    let alive = true;
    getRepositories(mode)
      .then(async (r) => {
        const loaded = await loadAll(r);
        if (!alive) return;
        setRepos(r);
        setData(loaded);
      })
      .catch(() => alive && setFailed(true));
    return () => { alive = false; };
  }, [attempt, mode]);

  const demo = useMemo(() => ({
    mode,
    setMode(next: Mode) {
      if (next === mode) return;
      setRepos(null);
      setData(null);
      setFailed(false);
      setSaveError(false);
      setModeState(next);
    },
  }), [mode]);

  /** Actualiza la pantalla de inmediato y guarda en segundo plano. */
  const commit = useCallback((patch: (d: Data) => Partial<Data>, persist: (r: Repositories) => Promise<unknown>, key?: string) => {
    setData((d) => (d ? { ...d, ...patch(d) } : d));
    if (repos) enqueue(() => persist(repos), key).then(() => setSaveError(false), () => setSaveError(true));
  }, [repos, enqueue]);

  const account = repos?.account;
  const state = useMemo<AppState | null>(() => {
    if (!data) return null;
    const vehicle = data.vehicles.find((v) => v.id === data.activeId);
    const items = (vehicle && data.lists[vehicle.id]) || [];
    const result = vehicle
      ? optimize({ vehicle, items, parts: data.parts, offers: data.offers, stores: data.stores, maxStores: data.preferences.maxStores })
      : null;

    const setItems = (next: ListItem[]) => {
      if (!vehicle) return;
      commit((d) => ({ lists: { ...d.lists, [vehicle.id]: next } }), (r) => r.quotes.saveList(vehicle.id, next), `lista-${vehicle.id}`);
    };

    return {
      ...data, vehicle, items, result,
      vehicleReminders: data.reminders.filter((r) => r.vehicleId === vehicle?.id),

      saveVehicle(input) {
        const plate = normalizePlate(input.plate);
        // Misma patente = mismo auto: se actualiza en vez de duplicarlo.
        const existing = data.vehicles.find((v) => v.id === input.id) ?? data.vehicles.find((v) => v.plate === plate);
        const id = existing?.id ?? crypto.randomUUID();
        const saved: Vehicle = { ...input, plate, id };
        const created = existing ? [] : defaultReminders(id, today());
        commit(
          (d) => ({
            vehicles: existing ? d.vehicles.map((v) => (v.id === id ? saved : v)) : [...d.vehicles, saved],
            reminders: [...d.reminders, ...created],
            activeId: id,
          }),
          async (r) => { await r.vehicles.save(saved); if (created.length) await r.reminders.save(created); },
        );
        return id;
      },
      removeVehicle(id) {
        commit((d) => {
          const vehicles = d.vehicles.filter((v) => v.id !== id);
          const lists = { ...d.lists };
          delete lists[id];
          return { vehicles, lists, reminders: d.reminders.filter((r) => r.vehicleId !== id), activeId: d.activeId === id ? vehicles[0]?.id : d.activeId };
        }, (r) => r.vehicles.remove(id));
      },
      setActive: (id) => setData((d) => d && { ...d, activeId: id }),

      addParts(partIds) {
        const fresh = partIds.filter((id) => !items.some((i) => i.partId === id)).flatMap((id): ListItem[] => {
          const part = data.parts.find((p) => p.id === id);
          return part ? [{ partId: id, quantity: 1, note: part.defaultNote ?? "", required: !part.optional }] : [];
        });
        if (fresh.length) setItems([...items, ...fresh]);
      },
      updateItem: (partId, patch) => setItems(items.map((i) => (i.partId === partId ? { ...i, ...patch } : i))),
      removeItem: (partId) => setItems(items.filter((i) => i.partId !== partId)),
      restoreItem: (item, index) => setItems([...items.slice(0, index), item, ...items.slice(index)]),

      addManualOffer(input) {
        const offer: Offer = { ...input, id: crypto.randomUUID(), isManual: true };
        commit((d) => ({ offers: [...d.offers, offer] }), (r) => r.quotes.addManualOffer(offer));
      },
      removeManualOffer: (id) => commit((d) => ({ offers: d.offers.filter((o) => o.id !== id) }), (r) => r.quotes.removeManualOffer(id)),

      createOrder(delivery) {
        if (!vehicle || !result?.best.lines.length) return null;
        const order: Order = {
          id: crypto.randomUUID(), vehicleId: vehicle.id, createdAt: today(), delivery,
          total: result.best.total, savings: result.savings,
          lines: result.best.lines.map((l) => ({
            partId: l.part.id, partName: l.part.name, storeId: l.store.id, quantity: l.quantity, unitPrice: l.unitPrice, code: l.offer.code,
          })),
        };
        const rest = items.filter((i) => !order.lines.some((l) => l.partId === i.partId));
        commit(
          (d) => ({ orders: [order, ...d.orders], lists: { ...d.lists, [vehicle.id]: rest } }),
          async (r) => { await r.orders.create(order); await r.quotes.saveList(vehicle.id, rest); },
        );
        return order.id;
      },
      saveReminder: (rem) => commit((d) => ({ reminders: d.reminders.map((x) => (x.id === rem.id ? rem : x)) }), (r) => r.reminders.save([rem]), rem.id),
      savePreferences: (p) => commit(() => ({ preferences: p }), (r) => r.preferences.save(p), "preferencias"),
      eraseMyData: account && (async () => { await enqueue(() => account.erase()); setData(null); setAttempt((a) => a + 1); }),
    };
  }, [data, commit, account, enqueue]);

  const status = useMemo<Status>(() => {
    if (state) return { kind: "ready", state };
    if (failed) return { kind: "error", retry: () => { setFailed(false); setAttempt((a) => a + 1); } };
    return { kind: "loading" };
  }, [state, failed]);

  return <DemoCtx.Provider value={demo}><Ctx.Provider value={status}><SaveErrorCtx.Provider value={saveError}>{children}</SaveErrorCtx.Provider></Ctx.Provider></DemoCtx.Provider>;
}

export const useAppStatus = () => useContext(Ctx);
export const useDemo = () => useContext(DemoCtx);
export const useSaveError = () => useContext(SaveErrorCtx);

/** Solo dentro de <AppShell>, que espera a que los datos estén listos. */
export function useApp(): AppState {
  const s = useContext(Ctx);
  if (s.kind !== "ready") throw new Error("useApp necesita estar dentro de <AppShell>");
  return s.state;
}
