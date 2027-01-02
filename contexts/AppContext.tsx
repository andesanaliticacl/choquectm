"use client";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { ListItem, Offer, Preferences, PricePoint, QuoteRequest, Store, Vehicle } from "@/types";
import { createRepositories } from "@/repositories";
import { evaluateCompat, grossPrice } from "@/services/compat";
import { normalizar } from "@/utils/format";
import { MAX_COMPARAR } from "@/services/comparar";
import { optimize } from "@/services/optimizer";
import * as seed from "@/mock/seed";
import { tipoValido } from "@/services/autos";
import * as storage from "@/services/storage";

interface Data {
  vehicles: Vehicle[]; items: ListItem[]; stores: Store[]; offers: Offer[];
  requests: QuoteRequest[]; history: PricePoint[]; prefs: Preferences;
}

function useStore() {
  const [repos] = useState(createRepositories);
  const [data, setData] = useState<Data | null>(null);
  const [activeId, setActiveId] = useState("");
  const [maxTiendas, setMax] = useState<number | null>(null);
  const [toast, setToast] = useState("");
  const [recientes, setRecientes] = useState<storage.Recent[]>([]);
  const [solicitudes, setSolicitudes] = useState<storage.Solicitud[]>([]);
  const [creator, setCreator] = useState<Vehicle | "nuevo" | null>(null);
  const [seguidos, setSeguidos] = useState<string[]>([]);
  const [comparados, setComparados] = useState<string[]>([]);

  useEffect(() => {
    Promise.all([repos.vehicles.list(), repos.parts.list(), repos.stores.list(), repos.quotes.offers.list(),
      repos.quotes.requests.list(), repos.history.list(), repos.preferences.get()])
      .then(([vehicles, items, stores, offers, requests, history, prefs]) => {
        const s = storage.load();
        if (!s) return setData({ vehicles, items, stores, offers, requests, history, prefs });
        // Lo guardado por el usuario se suma a los datos de demostración.
        s.custom.forEach((p) => { if (!seed.catalog.some((c) => c.id === p.id)) seed.catalog.push(p); });
        const manual = (o: Offer) => s.offers.some((x) => x.storeId === o.storeId && x.partId === o.partId);
        setActiveId(s.activeId); setRecientes(s.recientes ?? []); setSolicitudes(s.solicitudes ?? []); setSeguidos(s.seguidos ?? []); setComparados((s.comparados ?? []).filter((id) => seed.catalog.some((c) => c.id === id)).slice(0, MAX_COMPARAR)); setMax(s.prefs.maxTiendas);
        setData({ vehicles: s.vehicles.map((v) => ({ ...v, tipo: tipoValido(v) })), items: s.items, stores, requests, prefs: s.prefs,
          offers: [...offers.filter((o) => !manual(o)), ...s.offers], history: [...history, ...s.history] });
      });
  }, [repos]);

  useEffect(() => {
    if (!data) return;
    storage.save({
      vehicles: data.vehicles, activeId, items: data.items, prefs: data.prefs, recientes, solicitudes, seguidos, comparados,
      custom: seed.catalog.filter((p) => p.id.startsWith("custom-")),
      offers: data.offers.filter((o) => o.origin === "manual"), history: data.history.filter((p) => p.origin === "manual"),
    });
  }, [data, activeId, recientes, solicitudes, seguidos, comparados]);

  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(""), 3500); return () => clearTimeout(t); }, [toast]);

  const d = data ?? { vehicles: [], items: [], stores: [], offers: [], requests: [], history: [], prefs: seed.preferences };
  const vehicle = d.vehicles.find((v) => v.id === activeId) ?? d.vehicles[0] ?? null;
  const items = d.items.filter((i) => i.vehicleId === vehicle?.id);

  const result = useMemo(() => {
    const selected = items.filter((i) => i.incluida);
    const offers = d.offers.flatMap((o) => {
      const item = selected.find((i) => i.partId === o.partId);
      if (!item || !vehicle || o.agotado) return [];
      if (d.prefs.tipo !== "indiferente" && o.kind !== "desconocido" && o.kind !== d.prefs.tipo) return [];
      return [{ partId: o.partId, storeId: o.storeId, unitPrice: grossPrice(o), compat: evaluateCompat(o, vehicle, item.zona).estado }];
    });
    return optimize(selected.map((i) => ({ id: i.partId, cantidad: i.cantidad })), offers, maxTiendas);
  }, [data, activeId, maxTiendas]); // eslint-disable-line react-hooks/exhaustive-deps

  function patch<K extends keyof Data>(key: K, fn: (v: Data[K]) => Data[K]) {
    setData((prev) => {
      if (!prev) return prev;
      const next = { ...prev, [key]: fn(prev[key]) };
      if (key === "vehicles") repos.vehicles.saveAll(next.vehicles);
      if (key === "items") repos.parts.saveAll(next.items);
      if (key === "offers") repos.quotes.offers.saveAll(next.offers);
      if (key === "history") repos.history.saveAll(next.history);
      if (key === "prefs") repos.preferences.save(next.prefs);
      return next;
    });
  }

  return {
    ready: !!data, ...d, vehicle, items, result, maxTiendas, toast,
    notify: setToast, seguidos,
    seguir(partId: string) { setSeguidos((all) => (all.includes(partId) ? all.filter((x) => x !== partId) : [...all, partId])); }, creator, setCreator,
    comparados,
    /** Agrega o quita un producto de la comparación. */
    comparar(partId: string) {
      if (comparados.includes(partId)) return setComparados(comparados.filter((x) => x !== partId));
      if (comparados.length >= MAX_COMPARAR) return setToast(`Puedes comparar hasta ${MAX_COMPARAR}. Quita uno primero.`);
      setComparados([...comparados, partId]);
    },
    vaciarComparacion() { setComparados([]); },
    recientes: recientes.filter((r) => r.vehicleId === vehicle?.id).map((r) => r.q),
    recordar(q: string) {
      if (!vehicle || q.trim().length < 2) return;
      setRecientes((all) => [{ vehicleId: vehicle.id, q: q.trim() }, ...all.filter((r) => r.vehicleId !== vehicle.id || r.q !== q.trim())].slice(0, 20));
    },
    solicitudes,
    pedirServicio(s: storage.Solicitud) { setSolicitudes((all) => [s, ...all].slice(0, 50)); },
    updatePrefs(change: Partial<Preferences>) { patch("prefs", (p) => ({ ...p, ...change })); },
    reiniciar() { storage.clear(); location.href = "/"; },
    /** Busca la pieza por nombre; si no existe en el catálogo, la crea (en memoria). */
    ensurePart(nombre: string): string {
      const n = normalizar(nombre.trim());
      const found = seed.catalog.find((c) => normalizar(c.nombre) === n);
      if (found) return found.id;
      const id = `custom-${n.replace(/[^a-z0-9]+/g, "-")}`;
      if (!seed.catalog.some((c) => c.id === id)) seed.catalog.push({ id, nombre: nombre.trim(), zona: "Otros", size: "Mediana", aliases: "" });
      return id;
    },
    /** Agrega varias piezas; si ya está, solo actualiza la cantidad indicada. */
    addParts(list: { partId: string; cantidad?: number }[]) {
      if (!vehicle) return;
      patch("items", (all) => list.reduce((acc, { partId, cantidad }) => {
        const same = (i: ListItem) => i.vehicleId === vehicle.id && i.partId === partId;
        if (acc.some(same)) return cantidad ? acc.map((i) => (same(i) ? { ...i, cantidad } : i)) : acc;
        return [...acc, { ...seed.listItem(vehicle.id, partId), cantidad: cantidad ?? 1 }];
      }, all));
    },
    setMaxTiendas: setMax,
    setActive: setActiveId,
    saveVehicle(v: Vehicle) {
      patch("vehicles", (all) => all.some((x) => x.id === v.id) ? all.map((x) => (x.id === v.id ? v : x)) : [...all, v]);
      if (!d.vehicles.some((x) => x.id === v.id)) setActiveId(v.id);
    },
    removeVehicle(id: string) {
      patch("vehicles", (all) => all.filter((v) => v.id !== id));
      patch("items", (all) => all.filter((i) => i.vehicleId !== id));
    },
    addPart(partId: string) {
      if (!vehicle) return;
      patch("items", (all) => all.some((i) => i.vehicleId === vehicle.id && i.partId === partId) ? all : [...all, seed.listItem(vehicle.id, partId)]);
    },
    applyTemplate(name: string) {
      if (!vehicle) return;
      patch("items", (all) => [...all, ...seed.templates[name]
        .filter((id) => !all.some((i) => i.vehicleId === vehicle.id && i.partId === id))
        .map((id) => seed.listItem(vehicle.id, id))]);
    },
    updateItem(id: string, change: Partial<ListItem>) { patch("items", (all) => all.map((i) => (i.id === id ? { ...i, ...change } : i))); },
    removeItem(id: string) { patch("items", (all) => all.filter((i) => i.id !== id)); },
    addManualOffers(list: Offer[]) {
      patch("offers", (all) => [...all.filter((x) => !list.some((o) => o.storeId === x.storeId && o.partId === x.partId)), ...list]);
      patch("history", (all) => [...all, ...list.map((o) => ({ partId: o.partId, storeId: o.storeId, price: grossPrice(o), date: o.quotedAt, origin: "manual" as const }))]);
    },
    savePrefs(p: Preferences) { patch("prefs", () => p); setMax(p.maxTiendas); },
  };
}

type AppStore = ReturnType<typeof useStore>;
const Ctx = createContext<AppStore | null>(null);
export function AppProvider({ children }: { children: ReactNode }) {
  return <Ctx.Provider value={useStore()}>{children}</Ctx.Provider>;
}
export function useApp() {
  const c = useContext(Ctx);
  if (!c) throw new Error("Falta AppProvider");
  return c;
}
