/** WhatsApp de tu negocio (solo números, con 56). Si está vacío, quien envía elige el contacto. */
export const NEGOCIO_WHATSAPP = "";
export const waLink = (texto: string) => `https://wa.me/${NEGOCIO_WHATSAPP}?text=${encodeURIComponent(texto)}`;

/** Marcha blanca: cambia la fecha de inicio o la duración aquí. */
export const MARCHA_BLANCA = { inicio: "2026-12-16", meses: 3 };

/** Solo negocios con los que de verdad hay acuerdo. Para el logo, copia el archivo en public/colaboradores/ y pon "/colaboradores/coroca.png". */
export interface Colaborador {
  id: string; nombre: string; detalle: string; logo: string; direccion: string; horario: string;
  /** "tienda" publica precios y aparece en el buscador; "taller" solo muestra su ficha. */
  tipo: "tienda" | "taller";
  ventas: string[]; atencion: string;
  /** Dirección de su web (https://...). Vacío mientras no esté confirmada. */
  web: string;
}
export const COLABORADORES: Colaborador[] = [
  {
    id: "coroca", nombre: "Repuestos Coroca", detalle: "Repuestos chinos", tipo: "tienda", logo: "/colaboradores/coroca.png", web: "",
    direccion: "San Isidro 760, Santiago Centro",
    horario: "Lunes a viernes 09:30 a 17:30 · Sábado 09:30 a 14:00",
    ventas: ["+56 9 5432 9781", "+56 9 7556 3867", "+56 9 4185 1018"],
    atencion: "+56 9 7998 4687",
  },
  // Datos de contacto por confirmar: la ficha muestra solo lo que esté lleno.
  { id: "garage-re", nombre: "Garage Roberto Espinoza", detalle: "Taller mecánico", tipo: "taller", logo: "/colaboradores/garage-roberto-espinoza.png", web: "", direccion: "", horario: "", ventas: [], atencion: "" },
];
/** Los colaboradores que venden repuestos. */
export const TIENDAS = COLABORADORES.filter((c) => c.tipo === "tienda");

/** Contacto de ChoqueCTM. Lo vacío no se muestra. */
export const CONTACTO = { email: "contacto.pascualdelgado@gmail.com", instagram: "choquectm" };

/** Marcas que cubren hoy los colaboradores. */
export const MARCAS = ["Foton", "Chery"];
