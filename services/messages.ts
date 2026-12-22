import type { ListItem, Part, Vehicle } from "@/types";
import { formatPlate } from "@/utils/plate";

export const vehicleLine = (v: Vehicle) =>
  [`${v.make} ${v.model}`, v.version, v.year, v.phase, v.engine && `motor ${v.engine}`, `patente ${formatPlate(v.plate)}`]
    .filter(Boolean).join(" · ");

export function quoteRequestMessage(vehicle: Vehicle, items: ListItem[], parts: Part[], kind?: string): string {
  const lines = items.flatMap((i) => {
    const p = parts.find((x) => x.id === i.partId);
    return p ? [`- ${i.quantity} x ${p.name}`] : [];
  });
  return [
    "Hola, necesito cotizar repuestos para este auto:",
    vehicleLine(vehicle),
    ...(vehicle.vin ? [`VIN: ${vehicle.vin}`] : []),
    "", ...lines, "",
    "Por cada pieza, ¿me pueden indicar?",
    "1. Si tienen stock",
    "2. Precio final con IVA incluido",
    "3. Código, y si es original o alternativo",
    "4. Costo de despacho y vigencia de la cotización",
    ...(kind && kind !== "indiferente" ? ["", `Prefiero repuesto ${kind}.`] : []),
    "", "Gracias.",
  ].join("\n");
}

/** Sin número, WhatsApp deja que la persona elija el contacto. */
export const whatsappUrl = (text: string, number = "") => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
export const mailtoUrl = (subject: string, body: string, to = "") =>
  `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
export const telUrl = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;
