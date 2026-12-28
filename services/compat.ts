import type { Compat, Offer, Vehicle, Zone } from "@/types";
import { normalizar } from "@/utils/format";

const same = (a: string, b: string) => normalizar(a.trim()) === normalizar(b.trim());

/** No asume equivalencia por nombre: compara el vehículo cotizado con el del usuario. */
export function evaluateCompat(offer: Offer, v: Vehicle, zona: Zone): { estado: Compat; motivo: string } {
  const f = offer.fits;
  if (f) {
    if (!f.marca) return { estado: "amarillo", motivo: "Producto genérico: confirma que sirve para tu motor." };
    const para = `${f.marca}${f.modelos.length ? ` ${f.modelos.join(" / ")}` : ""}${f.desde ? ` ${f.desde}-${f.hasta}` : ""}`;
    const calza = same(f.marca, v.marca) && (!f.modelos.length || f.modelos.some((m) => same(m, v.modelo))) && (!f.desde || (v.anio >= f.desde && v.anio <= f.hasta!));
    return calza ? { estado: "amarillo", motivo: "Confirma año y motor con la tienda." } : { estado: "rojo", motivo: `Es para ${para}.` };
  }
  const q = offer.quotedFor;
  if (!same(q.marca, v.marca) || !same(q.modelo, v.modelo)) return { estado: "rojo", motivo: `Cotizado para ${q.marca} ${q.modelo}.` };
  if (q.anio !== v.anio) return { estado: "rojo", motivo: `Cotizado para el año ${q.anio}. Tu nave es ${v.anio}.` };
  if (!same(q.fase, v.fase)) return { estado: "amarillo", motivo: `Cotizado para ${q.fase}. Verificar con ${v.fase}.` };
  const motorImporta = zona === "Enfriamiento" || zona === "Mecánica";
  if (motorImporta && !same(q.motor, v.motor))
    return { estado: "amarillo", motivo: `Cotizado para motor ${q.motor}. Verificar compatibilidad con ${v.motor}.` };
  return { estado: "verde", motivo: "Compatible con los datos disponibles." };
}

export const grossPrice = (o: { price: number; priceIncludesVat: boolean }) =>
  o.priceIncludesVat ? o.price : Math.round(o.price * 1.19);
