/**
 * Precios de Repuestos Coroca, copiados de capturas de su tienda web (se asume IVA incluido).
 * "modelos" vacío = sirve para cualquier modelo de la marca; "marca" vacía = producto genérico.
 */
import type { Zone } from "@/types";

export const FECHA_PRECIOS_COROCA = "2026-12-16";
export interface PrecioColaborador {
  repuesto: string; precio: number; zona: Zone; marca: string; modelos: string[];
  desde?: number; hasta?: number; agotado?: boolean; original?: boolean;
  /** Enlace a la publicación y precio tachado, si viene de Mercado Libre. */
  url?: string; antes?: number;
}
type Extra = Partial<Pick<PrecioColaborador, "desde" | "hasta" | "agotado" | "original">>;
const P = (repuesto: string, precio: number, zona: Zone, marca: string, modelos: string[], extra: Extra = {}): PrecioColaborador =>
  ({ repuesto, precio, zona, marca, modelos, ...extra });
const no = { agotado: true };

export const PRECIOS_COROCA: PrecioColaborador[] = [
  P("Sensor Aceite Foton Midi 1.3", 13808, "Mecánica", "Foton", ["Midi"]),
  P("Valvula Iac Foton Midi 1.3, Truck 1.3, Cargo 1.3 Y Foton T3", 19559, "Mecánica", "Foton", ["Midi", "Truck", "Cargo", "T3"], no),
  P("Termostato Foton Midi 1.3", 16100, "Enfriamiento", "Foton", ["Midi"]),
  P("Terminal Derecho Foton Midi 1.3", 10432, "Dirección", "Foton", ["Midi"], no),
  P("Telecomando Foton Midi Cargo 1.3 y Midi Cargo 1.5", 51749, "Otros", "Foton", ["Midi", "Midi Cargo", "Cargo"]),
  P("Servofreno Con Bomba y Deposito Foton Midi 1.3 Original", 138438, "Mecánica", "Foton", ["Midi"], { original: true }),
  P("Filtro Aire Foton Midi 1.5", 5775, "Mecánica", "Foton", ["Midi"]),
  P("Correa Accesorios Foton View 2.2 4PK830", 8694, "Mecánica", "Foton", ["View"]),
  P("Bujias Torch Foton (4 Pack)", 13811, "Mecánica", "Foton", [], no),
  P("Bujias Foton Midi 1.6 Champion (4 Pack)", 19838, "Mecánica", "Foton", ["Midi"], no),
  P("Aceite Motor 10w-40 Sintetico Lubrax", 28750, "Mecánica", "", []),
  P("Aceite Lubrax Valora 5w-30 Sintetico Pack 2 Lt", 18475, "Mecánica", "", [], no),
  P("Pastillas Traseras Chery Tiggo 7 Ceramica", 33350, "Mecánica", "Chery", ["Tiggo 7"]),
  P("Pastillas Traseras Chery Tiggo 3 1.5 Ceramica", 33350, "Mecánica", "Chery", ["Tiggo 3"]),
  P("Bandeja Izquierda Chery Tiggo 3 1.6 2017 Al 2019", 40345, "Dirección", "Chery", ["Tiggo 3"], { desde: 2017, hasta: 2019, agotado: true }),
  P("Bandeja Izquierda Chery Tiggo 2.0 2005 Al 2014", 40345, "Dirección", "Chery", ["Tiggo"], { desde: 2005, hasta: 2014, agotado: true }),
  P("Bandeja Izquierda Chery Tiggo 1.6 2008 Al 2014", 40345, "Dirección", "Chery", ["Tiggo"], { desde: 2008, hasta: 2014, agotado: true }),
  P("Bandeja Derecha Chery Tiggo 3 1.6 2017 Al 2019", 34500, "Dirección", "Chery", ["Tiggo 3"], { desde: 2017, hasta: 2019, agotado: true }),
  P("Cruceta Cardan Foton TM3 1.5 (29x77)", 17319, "Mecánica", "Foton", ["TM3"]),
  P("Empaquetadura Tapa Valvulas Foton Midi 1.3", 8050, "Mecánica", "Foton", ["Midi"]),
  P("Correa Accesorios Aire Acondi 5pk835 Foton Tm3 1.5", 12387, "Mecánica", "Foton", ["TM3"]),
  P("Computador Ecu Direccion Foton Midi 1.3 y T3", 191763, "Dirección", "Foton", ["Midi", "T3"], no),
];
