export type Zone = "Carrocería" | "Luces" | "Enfriamiento" | "Dirección" | "Mecánica" | "Otros";
export type Size = "Pequeña" | "Mediana" | "Voluminosa" | "Necesita auto";
export type Compat = "verde" | "amarillo" | "rojo";
export type PartKind = "original" | "alternativo" | "desconocido";

export interface Vehicle {
  id: string; marca: string; modelo: string; anio: number; version: string;
  fase: string; motor: string; patente: string; vin: string;
  tipo: "Sedán" | "Hatchback" | "SUV" | "Camioneta" | "Furgón";
  /** Foto subida por el usuario (solo en memoria) */
  foto?: string;
  color?: string;
}
export interface CatalogPart { id: string; nombre: string; zona: Zone; size: Size; aliases?: string }
export interface ListItem {
  id: string; vehicleId: string; partId: string; nombre: string; zona: Zone; size: Size;
  cantidad: number; lado: "" | "Izquierdo" | "Derecho"; nota: string; opcional: boolean; incluida: boolean;
}
export interface Store { id: string; nombre: string; direccion: string; telefono: string; whatsapp?: string; horario: string }
export interface Offer {
  storeId: string; partId: string; price: number; priceIncludesVat: boolean; code: string; kind: PartKind;
  /** Vehículo para el que la tienda cotizó */
  quotedFor: { marca: string; modelo: string; anio: number; fase: string; motor: string };
  note?: string; quotedAt: string; validUntil?: string; origin: "demo" | "manual" | "colaborador";
  agotado?: boolean;
  /** Publicación donde se vio el precio (hoy, Mercado Libre) y el precio tachado que mostraba */
  url?: string; antes?: number;
  /** Para qué autos publica la tienda el producto */
  fits?: { marca: string; modelos: string[]; desde?: number; hasta?: number };
}
export interface PricePoint { partId: string; storeId: string; date: string; price: number; origin: "demo" | "manual" | "colaborador" }
export interface QuoteRequest { id: string; storeId: string; requestedAt: string; respondedAt?: string }
export interface Preferences {
  nombre: string; comuna: string; telefono: string; correo: string; favoritas: string[]; taller: string;
  tipo: "original" | "alternativo" | "indiferente"; presupuesto: number | null;
  entrega: "Retirar" | "Solicitar despacho" | "Enviar al taller"; maxTiendas: number | null; notificaciones: boolean;
  inscrito?: boolean;
  alias?: string; casco?: { color: string; emblema: string };
}
