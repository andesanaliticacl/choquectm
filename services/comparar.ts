import type { CatalogPart, Offer, Vehicle } from "@/types";
import { autoDe, ofertasDe, type OfertaVista } from "@/services/buscar";
import { clp, normalizar } from "@/utils/format";

export const MAX_COMPARAR = 3;
export type Prioridad = "equilibrio" | "precio" | "original";
export interface Cantidad { valor: number; unidad: "litro" | "kilo"; texto: string }
export interface Comparado {
  p: CatalogPart; mejor: OfertaVista | null; tiendas: number;
  /** Lo que el nombre publicado dice del producto. Lo que no dice queda vacío: no se adivina. */
  tipo: string; especificacion: string; lado: string; eje: string; cantidad: Cantidad | null; porUnidad: number | null;
}
export interface Balance {
  ganador: string | null; titulo: string; detalle: string;
  /** Si tiene sentido decir cuál es más barato */
  comparables: boolean;
  puntos: Record<string, { favor: string[]; ojo: string[] }>;
}

const TIPOS: [RegExp, string][] = [
  [/^sensor/, "sensor"], [/refrigerante|anticongelante/, "refrigerante"], [/liquido.*freno/, "líquido de freno"], [/^grasa/, "grasa"],
  [/aceite.*(transmision|80w|75w|atf)/, "aceite de transmisión"], [/^aceite/, "aceite de motor"],
  [/kit.*filtro/, "kit de filtros"], [/filtro.*aire/, "filtro de aire"], [/filtro.*aceite/, "filtro de aceite"],
  [/radiador calefaccion/, "radiador de calefacción"], [/radiador/, "radiador"], [/pastilla/, "pastillas de freno"], [/balatas y tambores/, "balatas y tambores"], [/balata/, "balatas"],
  [/disco/, "discos de freno"], [/bujia/, "bujías"], [/bisagra/, "bisagra"], [/chapa/, "chapa"], [/optico/, "óptico"], [/foco trasero/, "foco trasero"],
];
/** Se venden por contenido: sin saber cuánto traen, el precio solo no dice cuál conviene. */
export const ENVASADOS = /aceite de|refrigerante|líquido|grasa/;
const UNIDAD: Record<string, [Cantidad["unidad"], number]> = { l: ["litro", 1], lt: ["litro", 1], lts: ["litro", 1], litro: ["litro", 1], litros: ["litro", 1], ml: ["litro", 0.001], cc: ["litro", 0.001], g: ["kilo", 0.001], gr: ["kilo", 0.001], gramos: ["kilo", 0.001], kg: ["kilo", 1] };

export function leerCantidad(nombre: string): Cantidad | null {
  const n = normalizar(nombre);
  // "Pack 2 Lt" puede ser 2 litros o 2 envases: no se adivina.
  if (/pack\s*\d+\s*(l|lt|lts|litros?)\b/.test(n)) return null;
  const m = n.match(/(\d+(?:[.,]\d+)?)\s*(litros?|lts?|ml|cc|gramos|gr|kg|g|l)\b/);
  if (!m) return null;
  const [unidad, factor] = UNIDAD[m[2]];
  const pack = Number(n.match(/pack\s*(\d+)/)?.[1] ?? (/\(par\)/.test(n) ? 2 : 1));
  const valor = Number(m[1].replace(",", ".")) * factor * pack;
  return { valor, unidad, texto: `${pack > 1 ? `${pack} de ` : ""}${m[1].replace(".", ",")} ${{ l: "L", m: "ml", c: "cc", g: "g", k: "kg" }[m[2][0]]}` };
}

export function leerFicha(nombre: string) {
  const n = normalizar(nombre);
  const tipo = TIPOS.find(([r]) => r.test(n))?.[1] ?? n.replace(/^(kit|juego) (de )?/, "").split(/\s+/)[0];
  const visc = n.match(/\b(\d{1,2})w-?\s?(\d{2})\b/), dot = n.match(/\bdot\s?(\d(?:\.\d)?)/);
  const color = tipo === "refrigerante" ? n.match(/\b(rojo|verde|rosa|azul|amarillo)\b/)?.[1] : undefined;
  return {
    tipo, cantidad: leerCantidad(nombre),
    especificacion: visc ? `${visc[1]}W-${visc[2]}` : dot ? `DOT ${dot[1]}` : color ? color[0].toUpperCase() + color.slice(1) : "",
    lado: /izquierd/.test(n) ? "izquierdo" : /derech/.test(n) ? "derecho" : "",
    eje: /delanter/.test(n) ? "delantero" : /traser/.test(n) ? "trasero" : "",
  };
}

export function prepararComparacion(ids: string[], catalog: CatalogPart[], offers: Offer[], auto: Vehicle | null): Comparado[] {
  return ids.flatMap((id) => {
    const p = catalog.find((c) => c.id === id);
    if (!p) return [];
    const ofertas = ofertasDe(p, offers, auto), mejor = ofertas[0] ?? null, ficha = leerFicha(p.nombre);
    return [{ p, mejor, tiendas: new Set(ofertas.map((x) => x.o.storeId)).size, ...ficha, porUnidad: mejor && ficha.cantidad ? Math.round(mejor.price / ficha.cantidad.valor) : null }];
  });
}

const distintos = (v: string[]) => new Set(v).size > 1;
const choca = (v: string[]) => distintos(v.filter(Boolean));

/** Explica a favor, en contra y, solo si los productos se reemplazan entre sí, cuál conviene. */
export function hacerBalance(xs: Comparado[], prioridad: Prioridad, hayAuto: boolean): Balance | null {
  if (xs.length < 2) return null;
  const sirve = (x: Comparado) => x.mejor?.compat?.estado !== "rojo";
  const listos = xs.filter((x) => x.mejor && !x.mejor.o.agotado && sirve(x));

  const mismoTipo = !distintos(xs.map((x) => x.tipo));
  const mismaPieza = mismoTipo && !choca(xs.map((x) => x.lado)) && !choca(xs.map((x) => x.eje));
  const mismaFicha = !distintos(xs.map((x) => x.especificacion));
  const mismoAuto = hayAuto || !distintos(xs.flatMap((x) => (x.mejor ? [autoDe(x.mejor.o)] : [])));
  // Un envase de 6 litros no se compara por precio con uno de 1: se usa el precio por litro o kilo.
  const conCantidad = listos.filter((x) => x.cantidad);
  const porUnidad = conCantidad.length === listos.length && !distintos(listos.map((x) => x.cantidad!.unidad));
  const cantidadClara = porUnidad || (!conCantidad.length && !ENVASADOS.test(xs[0].tipo));
  const comparables = mismaPieza && mismaFicha && mismoAuto && cantidadClara && listos.length > 0;
  const exacto = (x: Comparado) => (porUnidad ? x.porUnidad! : x.mejor!.price);
  const minimo = comparables ? Math.min(...listos.map(exacto)) : 0;
  // Menos de 1 % de diferencia es lo mismo: nadie elige por $1.
  const costo = (x: Comparado) => (exacto(x) <= minimo * 1.01 ? minimo : exacto(x));
  const unidad = porUnidad && comparables ? ` por ${listos[0].cantidad!.unidad}` : "";

  const puntos = Object.fromEntries(xs.map((x) => {
    const favor: string[] = [], ojo: string[] = [], m = x.mejor;
    if (!m) return [x.p.id, { favor, ojo: ["Ninguna tienda publicó su precio."] }];
    if (comparables && listos.includes(x) && listos.length > 1) {
      const mas = costo(x) - minimo;
      if (!mas) favor.push(listos.filter((y) => costo(y) === minimo).length > 1 ? `Entre los más baratos${unidad}.` : `El más barato${unidad}.`);
      else ojo.push(`Cuesta ${clp(mas)} más${unidad}.`);
    }
    if (m.o.agotado) ojo.push("Está agotado."); else if (m.o.origin !== "demo") favor.push("Publicado como disponible.");
    if (m.compat?.estado === "verde") favor.push("Compatible con tu auto.");
    if (m.compat?.estado === "amarillo") ojo.push(m.compat.motivo);
    if (m.compat?.estado === "rojo") ojo.push(`No le sirve a tu auto. ${m.compat.motivo}`);
    if (m.o.kind === "original") favor.push("Es original.");
    if (m.o.antes && m.o.antes > m.price) favor.push(`Rebajado ${clp(m.o.antes - m.price)}.`);
    if (m.o.origin === "demo") ojo.push("Es un precio de ejemplo.");
    return [x.p.id, { favor, ojo }];
  }));
  const sin = (titulo: string, detalle: string): Balance => ({ ganador: null, titulo, detalle, comparables, puntos });

  if (!mismoTipo) return sin("Son productos distintos", "Cada uno cumple otra función, así que no hay un ganador. Mira sus datos lado a lado.");
  if (!mismaPieza) return sin("Van en lugares distintos del auto", "Revisa si necesitas izquierdo o derecho, delantero o trasero.");
  if (!mismoAuto) return sin("Depende de tu auto", "Son para autos distintos. Agrega el tuyo y te decimos cuál le sirve.");
  if (hayAuto && !xs.some(sirve)) return sin("Ninguno le sirve a tu auto", "Busca otra opción antes de comprar.");
  if (!mismaFicha) return sin("No son iguales entre sí", "Cambia la especificación. Usa la que pide el manual de tu auto.");
  if (!listos.length) return sin("Ninguno está disponible ahora", "Pregunta a la tienda cuándo llegan.");
  if (!cantidadClara) {
    const barato = [...listos].sort((x, y) => x.mejor!.price - y.mejor!.price)[0];
    return sin("Falta saber cuánto trae cada uno", `Por envase, el de menor precio es el ${xs.indexOf(barato) + 1} (${clp(barato.mejor!.price)}). Pregunta cuánto trae antes de decidir.`);
  }

  const verde = (x: Comparado) => Number(x.mejor!.compat?.estado === "verde"), original = (x: Comparado) => Number(x.mejor!.o.kind === "original");
  const ventajas = (x: Comparado) => Number(costo(x) === minimo) + verde(x) + original(x);
  const nota = (x: Comparado): number[] => prioridad === "precio" ? [-costo(x), verde(x), original(x)]
    : prioridad === "original" ? [original(x), verde(x), -costo(x)] : [ventajas(x), -costo(x)];
  const orden = (a: Comparado, b: Comparado) => { const A = nota(a), B = nota(b), i = A.findIndex((v, k) => v !== B[k]); return i < 0 ? 0 : B[i] - A[i]; };
  const [a, b] = [...listos].sort(orden);
  if (b && orden(a, b) === 0) return sin("Están empatados", "Cuestan casi lo mismo y no vemos una diferencia clara. Elige por la tienda o la marca.");
  const razon = !b ? (hayAuto ? "Es el único disponible que puede servirle a tu auto." : "Es el único disponible ahora.")
    : costo(a) === minimo ? `${costo(b) === minimo ? "Está entre los más baratos" : "Es el más barato"}${unidad}${original(a) ? " y es original" : ""}.`
    : original(a) > original(b) ? `Es original. Cuesta ${clp(costo(a) - minimo)} más${unidad} que el más barato.`
    : `Calza mejor con tu auto. Cuesta ${clp(costo(a) - minimo)} más${unidad} que el más barato.`;
  const confirma = a.mejor!.o.origin === "demo" ? " Ojo: es un precio de ejemplo." : !verde(a) ? " Confirma con la tienda que le sirva a tu auto." : "";
  return { ganador: a.p.id, titulo: "Te conviene este", detalle: razon + confirma, comparables, puntos };
}
