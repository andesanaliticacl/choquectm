/** WhatsApp de tu negocio (solo números, con 56). Si está vacío, quien envía elige el contacto. */
export const NEGOCIO_WHATSAPP = "56922372677";
export const waLink = (texto: string) => `https://wa.me/${NEGOCIO_WHATSAPP}?text=${encodeURIComponent(texto)}`;

/** Marcha blanca: cambia la fecha de inicio o la duración aquí. */
export const MARCHA_BLANCA = { inicio: "2026-12-16", meses: 3 };

/**
 * Solo negocios con los que de verdad hay acuerdo. Cada uno tiene su página en /colaboradores/<id>, que se arma con estos datos.
 * Para sumar otro: copia un bloque, cambia los datos y deja su logo en public/colaboradores/. Lo vacío no se muestra o dice "Por confirmar".
 */
export interface Colaborador {
  id: string; nombre: string; detalle: string; logo: string; direccion: string; horario: string;
  /** "tienda" publica precios y aparece en el buscador; "taller" solo muestra su ficha. */
  tipo: "tienda" | "taller";
  ventas: string[]; atencion: string;
  /** Dirección de su web (https://...). Vacío mientras no esté confirmada. */
  web: string;
  /** Otros sitios suyos. Si no hay web, su página lleva a Mercado Libre y, si tampoco hay, a Instagram. */
  mercadoLibre?: string; instagram?: string;
  correo?: string;
  /** Cómo ubicarlo, por ejemplo "Cerca de Metro Matta". */
  referencia?: string;
  /** Foto de la entrada, en public/. */
  foto?: string;
  /** Color de su marca (se usa con letra blanca encima). */
  color: string;
  /** Una frase que resume lo que hace, y la lista de lo que ofrece. */
  resumen: string; hace: string[];
}

/** A dónde se envía a la gente después de leer el resumen. */
export function destino(c: Colaborador): { nombre: string; url: string } | null {
  if (c.web) return { nombre: "su página", url: c.web };
  if (c.mercadoLibre) return { nombre: "su Mercado Libre", url: c.mercadoLibre };
  if (c.instagram) return { nombre: "su Instagram", url: `https://www.instagram.com/${c.instagram}/` };
  return null;
}
export const COLABORADORES: Colaborador[] = [
  {
    id: "coroca", nombre: "Repuestos Coroca", detalle: "Repuestos chinos", tipo: "tienda", logo: "/colaboradores/coroca.png", web: "",
    direccion: "San Isidro 760, Santiago Centro",
    horario: "Lunes a viernes 09:30 a 17:30 · Sábado 09:30 a 14:00",
    ventas: ["+56 9 5432 9781", "+56 9 7556 3867", "+56 9 4185 1018"],
    atencion: "+56 9 7998 4687",
    mercadoLibre: "https://www.mercadolibre.cl/pagina/repuestoscoroca", color: "#b34700",
    resumen: "Repuestos para autos chinos, con foco en Foton y Chery.",
    hace: ["Mecánica y mantención", "Frenos", "Dirección y suspensión", "Sensores y electrónica", "Aceites y filtros"],
  },
  // Mismos datos que negocio/config.ts de su propia página (2026-12-31).
  {
    id: "garage-re", nombre: "Garage Roberto Espinoza", detalle: "Taller mecánico multimarcas", tipo: "taller", logo: "/colaboradores/garage-roberto-espinoza.png", web: "https://garagerobertoespinoza-green.vercel.app",
    direccion: "Roberto Espinoza 1150, Santiago Centro", referencia: "Cerca de Metro Matta",
    horario: "Lunes a viernes 09:30 a 18:00 · Sábado 09:30 a 14:30 · Domingos y feriados cerrado",
    ventas: ["+56 9 5735 3998"], atencion: "", correo: "garagerobertoespinoza@gmail.com", instagram: "garagerobertoespinoza", color: "#0a4694",
    foto: "/colaboradores/garage-roberto-espinoza-fachada.jpg",
    resumen: "Mecánica, frenos, pintura y desabolladura en Santiago Centro.",
    hace: ["Afinamiento", "Mantención", "Mecánica", "Frenos", "Desabolladura y pintura", "Scanner", "Batería y partes eléctricas", "Balanceo", "GPS y corta corriente"],
  },
];
/** Los colaboradores que venden repuestos. */
export const TIENDAS = COLABORADORES.filter((c) => c.tipo === "tienda");

/** Los talleres que se pueden elegir en /servicios/taller. */
export const TALLERES = COLABORADORES.filter((c) => c.tipo === "taller");

/** Contacto de ChoqueCTM. Lo vacío no se muestra. */
export const CONTACTO = { email: "contacto.pascualdelgado@gmail.com", instagram: "choquectm", whatsapp: "+56 9 2237 2677" };

/** Marcas que cubren hoy los colaboradores. */
export const MARCAS = ["Foton", "Chery", "Great Wall", "Haval", "JAC", "Maxus", "Changan", "Dongfeng", "FAW"];
