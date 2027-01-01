import type { CatalogPart, Compat, Offer, Vehicle } from "@/types";
import { evaluateCompat, grossPrice } from "@/services/compat";
import { FOTOS } from "@/data/fotos";
import { normalizar } from "@/utils/format";

export const FILTROS = { zona: "", marca: "", tienda: "", tipo: "", compat: "", orden: "", siguiendo: "", min: "", max: "" };
export type Filtros = typeof FILTROS;
export interface OfertaVista { o: Offer; price: number; compat: { estado: Compat; motivo: string } | null }
export interface Resultado { p: CatalogPart; ofertas: OfertaVista[] }

const rango = (x: OfertaVista) => (x.o.agotado ? 10 : 0) + (x.compat ? { verde: 0, amarillo: 1, rojo: 5 }[x.compat.estado] : 1);

/** Ofertas de una pieza, la más conveniente primero: disponible, que le sirva al auto y más barata. */
export function ofertasDe(p: CatalogPart, offers: Offer[], auto: Vehicle | null): OfertaVista[] {
  return offers.filter((o) => o.partId === p.id)
    .map((o) => ({ o, price: grossPrice(o), compat: auto ? evaluateCompat(o, auto, p.zona) : null }))
    .sort((a, b) => rango(a) - rango(b) || a.price - b.price);
}

/** Para qué auto es una oferta, en palabras. */
export function autoDe(o: Offer): string {
  if (!o.fits) return `${o.quotedFor.marca} ${o.quotedFor.modelo} ${o.quotedFor.anio}`;
  return [o.fits.marca, o.fits.modelos.join(", "), o.fits.desde && `${o.fits.desde} a ${o.fits.hasta}`].filter(Boolean).join(" ");
}

/** Funciona con o sin auto guardado. */
export function buscarRepuestos(d: { catalog: CatalogPart[]; offers: Offer[]; auto: Vehicle | null; q: string; f: Filtros; seguidos: string[] }): Resultado[] {
  const { auto, f } = d;
  const palabras = normalizar(d.q).split(/\s+/).filter(Boolean);
  const pideOferta = !!(f.marca || f.tienda || f.tipo || f.compat || f.min || f.max);
  const res = d.catalog.flatMap((p): Resultado[] => {
    if (f.zona && p.zona !== f.zona) return [];
    if (f.siguiendo && !d.seguidos.includes(p.id)) return [];
    const todas = ofertasDe(p, d.offers, auto);
    const texto = normalizar([p.nombre, p.aliases, auto && `${auto.marca} ${auto.modelo} ${auto.anio} ${auto.motor}`, ...todas.map((x) => autoDe(x.o))].join(" "));
    if (!palabras.every((t) => texto.includes(t))) return [];
    const ofertas = todas.filter(({ o, price, compat }) => (!f.tienda || o.storeId === f.tienda) && (!f.tipo || o.kind === f.tipo) && (!f.marca || o.fits?.marca === f.marca)
      && (!f.compat || compat?.estado === f.compat) && (!f.min || price >= Number(f.min)) && (!f.max || price <= Number(f.max)));
    return pideOferta && !ofertas.length ? [] : [{ p, ofertas }];
  });
  const nota = (r: Resultado) => (r.ofertas[0] ? rango(r.ofertas[0]) + (r.ofertas[0].o.origin === "demo" ? 0.5 : 0) : 4);
  const precio = (r: Resultado) => r.ofertas[0]?.price ?? Infinity;
  const signo = f.orden === "mayor" ? -1 : 1;
  return res.sort((a, b) => {
    // A igual conveniencia, primero lo que tiene foto real.
    if (!f.orden) return nota(a) - nota(b) || Number(!FOTOS[a.p.id]) - Number(!FOTOS[b.p.id]);
    // Lo que no tiene precio va siempre al final.
    if (!a.ofertas.length || !b.ofertas.length) return Number(!a.ofertas.length) - Number(!b.ofertas.length);
    return signo * (precio(a) - precio(b));
  });
}
