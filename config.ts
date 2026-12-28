/** WhatsApp de tu negocio (solo números, con 56). Si está vacío, quien envía elige el contacto. */
export const NEGOCIO_WHATSAPP = "";
export const waLink = (texto: string) => `https://wa.me/${NEGOCIO_WHATSAPP}?text=${encodeURIComponent(texto)}`;

/** Marcha blanca: cambia la fecha de inicio o la duración aquí. */
export const MARCHA_BLANCA = { inicio: "2026-12-16", meses: 3 };

/** Solo negocios con los que de verdad hay acuerdo. Para el logo, copia el archivo en public/colaboradores/ y pon "/colaboradores/coroca.png". */
export interface Colaborador {
  id: string; nombre: string; detalle: string; logo: string; direccion: string; horario: string;
  ventas: string[]; atencion: string;
  /** Dirección de su web (https://...). Vacío mientras no esté confirmada. */
  web: string;
}
export const COLABORADORES: Colaborador[] = [
  {
    id: "coroca", nombre: "Repuestos Coroca", detalle: "Repuestos chinos", logo: "", web: "",
    direccion: "San Isidro 760, Santiago Centro",
    horario: "Lunes a viernes 09:30 a 17:30 · Sábado 09:30 a 14:00",
    ventas: ["+56 9 5432 9781", "+56 9 7556 3867", "+56 9 4185 1018"],
    atencion: "+56 9 7998 4687",
  },
];

/** Marcas que cubren hoy los colaboradores. */
export const MARCAS = ["Foton", "Chery"];
