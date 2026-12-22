import { seedPreferences } from "@/mock/seed";
import type { Repositories } from "@/repositories/types";
import type { Fitment, ListItem, Offer, Order, Part, Preferences, Reminder, Store, Vehicle } from "@/types";
import { getSupabase } from "./client";

/**
 * Leer no crea nada: quien solo mira ve el catálogo público.
 * Al guardar algo por primera vez se crea un usuario anónimo, sin correo ni clave, que queda en ese navegador.
 */

function unwrap<R extends { data: unknown; error: { message: string } | null }>({ data, error }: R): NonNullable<R["data"]> {
  if (error) throw new Error(error.message);
  return data as NonNullable<R["data"]>;
}
/** null (SQL) → undefined (app) */
const opt = <T>(v: T | null): T | undefined => v ?? undefined;

/* eslint-disable @typescript-eslint/no-explicit-any -- filas sin tipos generados; usar `supabase gen types` al activar */
const toVehicle = (r: any): Vehicle => ({
  id: r.id, plate: r.plate, make: r.make, model: r.model, year: r.year, version: opt(r.version), phase: opt(r.phase), engine: opt(r.engine),
  vin: opt(r.vin), color: r.color, nickname: opt(r.nickname), mileageKm: opt(r.mileage_km), workshop: r.workshop,
});
const toOffer = (r: any): Offer => ({
  id: r.id, partId: r.product_id, storeId: r.store_id, price: r.price, priceIncludesVat: r.price_includes_vat, code: opt(r.code), kind: opt(r.kind),
  // Sin datos de compatibilidad queda vacío, y eso se traduce en "Por verificar".
  fitment: (one(r.product_compatibility)?.fitment ?? {}) as Fitment,
  validityDays: opt(r.validity_days), validUntil: opt(r.valid_until), stock: opt(r.stock), isDemo: r.is_demo, isManual: r.user_id !== null,
});
const one = (x: any) => (Array.isArray(x) ? x[0] : x);
const toReminder = (r: any): Reminder => ({
  id: r.id, vehicleId: r.vehicle_id, kind: r.kind, enabled: r.enabled, dueDate: opt(r.due_date), everyKm: opt(r.every_km), lastKm: opt(r.last_km),
});
/* eslint-enable @typescript-eslint/no-explicit-any */

export function createSupabaseRepositories(): Repositories {
  const db = getSupabase();
  const currentUser = async () => (await db.auth.getSession()).data.session?.user.id;
  let creating: Promise<string> | undefined;
  /** Usuario de este navegador. Lo crea si no existe; dos guardados a la vez comparten el mismo. */
  const ensureUser = async () => (await currentUser()) ?? (creating ??= db.auth.signInAnonymously().then(({ data, error }) => {
    if (error || !data.user) throw new Error(error?.message ?? "No se pudo crear la sesión");
    return data.user.id;
  }).finally(() => { creating = undefined; }));
  /** Datos personales: sin usuario todavía, no hay nada que pedir. */
  const mine = async <T>(empty: T, read: (id: string) => Promise<T>) => { const id = await currentUser(); return id ? read(id) : empty; };

  return {
    vehicles: {
      list: () => mine([], async () => unwrap(await db.from("vehicles").select().order("created_at")).map(toVehicle)),
      save: async (v) => {
        await ensureUser();
        unwrap(await db.from("vehicles").upsert({
          id: v.id, plate: v.plate, make: v.make, model: v.model, year: v.year, version: v.version ?? null, phase: v.phase ?? null, engine: v.engine ?? null,
          vin: v.vin ?? null, color: v.color, nickname: v.nickname ?? null, mileage_km: v.mileageKm ?? null, workshop: v.workshop,
        }));
      },
      remove: async (id) => { unwrap(await db.from("vehicles").delete().eq("id", id)); },
      history: async () => [],
    },
    products: {
      listParts: async () => unwrap(await db.from("products").select("*, product_compatibility(fitment)")).map((r): Part => ({
        id: r.id, name: r.name, zone: r.zone, category: r.category, size: r.size, side: opt(r.side), keywords: r.keywords,
        defaultNote: opt(r.default_note), optional: r.optional, fitment: opt(one(r.product_compatibility)?.fitment),
      })),
    },
    stores: {
      list: async () => unwrap(await db.from("stores").select()).map((r): Store => ({
        id: r.id, name: r.name, kind: r.kind, isPartner: r.is_partner, address: opt(r.address), phone: opt(r.phone), whatsapp: opt(r.whatsapp),
        hours: opt(r.hours), shippingCost: opt(r.shipping_cost),
      })),
    },
    quotes: {
      listOffers: async () => unwrap(await db.from("offers").select("*, product_compatibility(fitment)")).map(toOffer),
      addManualOffer: async (o) => {
        unwrap(await db.from("offers").insert({
          id: o.id, user_id: await ensureUser(), product_id: o.partId, store_id: o.storeId, price: o.price, price_includes_vat: o.priceIncludesVat,
          code: o.code ?? null, kind: o.kind ?? null, valid_until: o.validUntil ?? null,
        }));
        unwrap(await db.from("product_compatibility").insert({ offer_id: o.id, fitment: o.fitment }));
      },
      removeManualOffer: async (id) => { unwrap(await db.from("offers").delete().eq("id", id)); },
      lists: () => mine({}, async () => {
        const rows = unwrap(await db.from("quote_requests").select("vehicle_id, quote_items(*)"));
        return Object.fromEntries(rows.map((r) => [r.vehicle_id, [...r.quote_items].sort((a, b) => a.position - b.position)
          .map((i): ListItem => ({ partId: i.product_id, quantity: i.quantity, note: i.note, required: i.required }))]));
      }),
      saveList: async (vehicleId, items) => {
        await ensureUser();
        const request = unwrap(await db.from("quote_requests").upsert({ vehicle_id: vehicleId, updated_at: new Date().toISOString() }, { onConflict: "vehicle_id" }).select("id").single());
        // Primero guarda y después borra lo que sobra: si algo falla, no se pierde la lista.
        if (items.length) {
          unwrap(await db.from("quote_items").upsert(items.map((i, position) => ({ request_id: request.id, product_id: i.partId, position, quantity: i.quantity, note: i.note, required: i.required }))));
        }
        const stale = db.from("quote_items").delete().eq("request_id", request.id);
        unwrap(await (items.length ? stale.not("product_id", "in", `(${items.map((i) => `"${i.partId}"`).join(",")})`) : stale));
      },
    },
    orders: {
      list: () => mine([], async () => unwrap(await db.from("orders").select("*, order_items(*)").order("created_at", { ascending: false })).map((r): Order => ({
        id: r.id, vehicleId: r.vehicle_id ?? "", createdAt: r.created_at, total: r.total, savings: r.savings, delivery: r.delivery,
        lines: r.order_items.map((l: Record<string, never>) => ({ partId: l.product_id, partName: l.product_name, storeId: l.store_id, quantity: l.quantity, unitPrice: l.unit_price, code: opt(l.code) })),
      }))),
      create: async (o) => {
        await ensureUser();
        unwrap(await db.from("orders").insert({ id: o.id, vehicle_id: o.vehicleId, created_at: o.createdAt, total: o.total, savings: o.savings, delivery: o.delivery }));
        unwrap(await db.from("order_items").insert(o.lines.map((l) => ({
          order_id: o.id, product_id: l.partId, product_name: l.partName, store_id: l.storeId, quantity: l.quantity, unit_price: l.unitPrice, code: l.code ?? null,
        }))));
      },
    },
    reminders: {
      list: () => mine([], async () => unwrap(await db.from("reminders").select()).map(toReminder)),
      save: async (list) => {
        await ensureUser();
        unwrap(await db.from("reminders").upsert(list.map((r) => ({
          id: r.id, vehicle_id: r.vehicleId, kind: r.kind, enabled: r.enabled, due_date: r.dueDate ?? null, every_km: r.everyKm ?? null, last_km: r.lastKm ?? null,
        }))));
      },
    },
    preferences: {
      get: () => mine(seedPreferences, async (id) => {
        const profile = unwrap(await db.from("profiles").select().eq("id", id).maybeSingle());
        if (!profile) return seedPreferences;
        const p = unwrap(await db.from("preferences").select().eq("user_id", id).maybeSingle());
        const base: Preferences = { ...seedPreferences, name: profile.name, comuna: profile.comuna, phone: profile.phone, email: profile.email };
        return p ? { ...base, workshop: p.workshop, favoriteStoreIds: p.favorite_store_ids, partKind: p.part_kind, maxBudget: opt(p.max_budget), delivery: p.delivery, maxStores: p.max_stores, sounds: p.sounds } : base;
      }),
      save: async (p) => {
        const id = await ensureUser();
        unwrap(await db.from("profiles").update({ name: p.name, comuna: p.comuna, phone: p.phone, email: p.email }).eq("id", id));
        unwrap(await db.from("preferences").upsert({
          user_id: id, workshop: p.workshop, favorite_store_ids: p.favoriteStoreIds, part_kind: p.partKind, max_budget: p.maxBudget ?? null,
          delivery: p.delivery, max_stores: p.maxStores, sounds: p.sounds,
        }));
      },
    },
    account: {
      erase: async () => {
        if (await currentUser()) unwrap(await db.rpc("delete_my_data"));
        await db.auth.signOut({ scope: "local" });
      },
    },
  };
}
