import { checkCompatibility } from "@/services/compatibility";
import type { PricedOffer } from "@/services/optimizer";
import type { CompatStatus, Offer, Part, Store, Vehicle } from "@/types";
import { finalPrice } from "@/utils/money";

export interface CatalogEntry {
  part: Part;
  offers: PricedOffer[];
  /** La oferta que representa a la pieza en su tarjeta */
  featured?: PricedOffer;
  /** Ausente = nadie la ha cotizado, no sabemos nada todavía */
  status?: CompatStatus;
  reason?: string;
}

const RANK: Record<CompatStatus, number> = { COMPATIBLE: 0, VERIFY: 1, INCOMPATIBLE: 2 };
export const PARTNER_TOLERANCE = 1.05;

/** Ordena por compatibilidad y precio. El partner va primero si es compatible y su precio está a 5% o menos del mejor. */
export function sortOffers(offers: PricedOffer[]): PricedOffer[] {
  const sorted = [...offers].sort((a, b) => RANK[a.compatibility.status] - RANK[b.compatibility.status] || a.unitPrice - b.unitPrice);
  const best = sorted[0];
  const partner = sorted.find((o) => o.store.isPartner && o.compatibility.status === "COMPATIBLE");
  if (!best || !partner || (best.compatibility.status === "COMPATIBLE" && partner.unitPrice > best.unitPrice * PARTNER_TOLERANCE)) return sorted;
  return [partner, ...sorted.filter((o) => o !== partner)];
}

export function buildCatalog(vehicle: Vehicle | undefined, parts: Part[], offers: Offer[], stores: Store[]): CatalogEntry[] {
  return parts.map((part) => {
    const priced = offers.filter((o) => o.partId === part.id).flatMap((offer): PricedOffer[] => {
      const store = stores.find((s) => s.id === offer.storeId);
      if (!store) return [];
      const unitPrice = finalPrice(offer.price, offer.priceIncludesVat);
      return [{
        offer, part, store, unitPrice, quantity: 1, total: unitPrice,
        compatibility: vehicle ? checkCompatibility(vehicle, offer.fitment, part.side) : { status: "VERIFY", reason: "Guarda tu auto para saber si calza." },
      }];
    });
    const sorted = sortOffers(priced);
    const featured = sorted[0];
    const own = !featured && vehicle && part.fitment ? checkCompatibility(vehicle, part.fitment, part.side) : undefined;
    return { part, offers: sorted, featured, status: featured?.compatibility.status ?? own?.status, reason: featured?.compatibility.reason ?? own?.reason };
  });
}

const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function matches(part: Part, query: string): boolean {
  const text = plain([part.name, part.zone, ...(part.keywords ?? [])].join(" "));
  return plain(query).split(/\s+/).filter(Boolean).every((word) => text.includes(word));
}

/** Cuántas piezas distintas tienen precio para una marca. */
export const countByMake = (offers: Offer[], make: string) =>
  new Set(offers.filter((o) => !o.isManual && o.fitment.make === make).map((o) => o.partId)).size;

/** La pieza compatible con mayor diferencia de precio entre tiendas. */
export function bestSaving(catalog: CatalogEntry[]) {
  return catalog
    .map((entry) => {
      const offers = entry.offers.filter((o) => o.compatibility.status === "COMPATIBLE" && !o.offer.isDemo).sort((a, b) => a.unitPrice - b.unitPrice);
      return { entry, offers, saving: offers.length > 1 ? offers.at(-1)!.unitPrice - offers[0]!.unitPrice : 0 };
    })
    .filter((d) => d.saving > 0)
    .sort((a, b) => b.saving - a.saving)[0];
}
