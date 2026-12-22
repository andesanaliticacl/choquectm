import type { Offer } from "@/types";
import { formatDate } from "@/utils/dates";

export function validityText(offer: Offer, today: string): { text: string; expired: boolean } | null {
  if (offer.validUntil) {
    const expired = offer.validUntil < today;
    return { expired, text: `${expired ? "Venció" : "Vence"} el ${formatDate(offer.validUntil)}${expired ? ". Confirma el precio" : ""}` };
  }
  if (offer.validityDays) return { expired: false, text: `Vale ${offer.validityDays} días desde que se cotizó. Confirma antes de ir` };
  return null;
}

export function OfferMeta({ offer, today }: { offer: Offer; today: string }) {
  const validity = validityText(offer, today);
  return (
    <p className="text-muted">
      {[offer.kind === "original" ? "Original" : offer.kind === "alternativo" ? "Alternativo" : null, offer.code && !offer.isDemo ? `Código ${offer.code}` : null, offer.isManual ? "Cotización manual" : null].filter(Boolean).join(" · ")}
      {validity && <span className={validity.expired ? "block font-bold text-red-text" : "block"}>{validity.text}.</span>}
    </p>
  );
}
