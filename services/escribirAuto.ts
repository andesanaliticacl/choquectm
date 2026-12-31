import { AUTOS } from "@/services/autos";
import { normalizar } from "@/utils/format";

export interface AutoSugerido { marca: string; modelo: string; anio: number | null }

const partes = (s: string) => normalizar(s).split(/[^a-z0-9]+/).filter(Boolean);
/** Cada auto con sus palabras y el modelo sin separadores, para que "cx5" encuentre "CX-5". */
const LISTA = Object.entries(AUTOS).flatMap(([marca, modelos]) => Object.keys(modelos).map((modelo) => {
  const m = partes(modelo);
  return { marca, modelo, palabras: [...partes(marca), ...m, ...(m.length > 1 ? [m.join("")] : [])] };
}));

/** Entiende "foton midi 2019" o "cx5 2017": sugiere los autos que calzan con todo lo escrito. */
export function sugerirAutos(texto: string, ahora = new Date().getFullYear(), max = 5): AutoSugerido[] {
  const escrito = partes(texto);
  if (escrito.join("").length < 2) return [];
  return LISTA.flatMap(({ marca, modelo, palabras }) => {
    const libres = [...palabras];
    let anio: number | null = null, puntos = 0, calces = 0;
    for (const [n, t] of escrito.entries()) {
      // Primero la palabra exacta y después la que empieza igual. Cada una se usa una sola vez: "peugeot 2008 2019".
      let i = libres.indexOf(t);
      if (i < 0 && !/^\d{4}$/.test(t)) i = libres.findIndex((p) => p.startsWith(t));
      if (i >= 0) { puntos += libres[i] === t ? 2 : 1; calces++; libres.splice(i, 1); continue; }
      const num = Number(t);
      if (/^\d{4}$/.test(t) && !anio && num >= 1950 && num <= ahora + 1) { anio = num; continue; }
      // Año a medio escribir al final: no borra las sugerencias.
      if (n === escrito.length - 1 && calces && /^(1|2|19|20)\d?$/.test(t)) continue;
      return [];
    }
    return calces ? [{ marca, modelo, anio, puntos }] : [];
  }).sort((a, b) => b.puntos - a.puntos).slice(0, max).map(({ marca, modelo, anio }) => ({ marca, modelo, anio }));
}
