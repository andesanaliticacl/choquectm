export type Side = "izquierdo" | "derecho";
export type PartSize = "pequena" | "mediana" | "voluminosa" | "necesita-auto";
export type PartKind = "original" | "alternativo";
export type CompatStatus = "COMPATIBLE" | "VERIFY" | "INCOMPATIBLE";
export type DeliveryMode = "retiro" | "casa" | "taller";
export type MaxStores = 1 | 2 | null;

export type CategoryId =
  | "carroceria" | "luces" | "enfriamiento" | "frenos"
  | "suspension" | "direccion" | "motor" | "filtros";

export interface Vehicle {
  id: string;
  plate: string;
  make: string;
  model: string;
  year: number;
  version?: string;
  phase?: string;
  engine?: string;
  vin?: string;
  color: string;
  nickname?: string;
  mileageKm?: number;
  workshop: string;
}

export interface Store {
  id: string;
  name: string;
  kind: "partner" | "taller" | "tienda";
  isPartner: boolean;
  address?: string;
  phone?: string;
  /** Solo dígitos con código de país, listo para wa.me */
  whatsapp?: string;
  hours?: string;
  /** CLP. Ausente = "Por cotizar" */
  shippingCost?: number;
}

/** Una pieza genérica del catálogo. No implica compatibilidad: eso lo define cada oferta. */
export interface Part {
  id: string;
  name: string;
  zone: string;
  category: CategoryId;
  size: PartSize;
  side?: Side;
  keywords?: string[];
  defaultNote?: string;
  optional?: boolean;
  /** Para piezas sin ofertas pero con aplicación conocida. */
  fitment?: Fitment;
}

/**
 * A qué autos sirve una oferta.
 * - `years`, `phases`, `engines`: aplicación conocida. Fuera de ella, no calza.
 * - `quotedFor*`: la tienda solo confirmó esos valores. Fuera de ellos hay que verificar.
 * - "ANY": el dato no influye en esta pieza.
 * - Ausente: no se sabe, y por lo tanto hay que verificar.
 */
export interface Fitment {
  make?: string;
  model?: string;
  years?: { from: number; to: number } | "ANY";
  quotedForYears?: number[];
  phases?: string[] | "ANY";
  engines?: string[] | "ANY";
  quotedForEngines?: string[];
  side?: Side;
  /** La tienda confirmó por teléfono que sirve para este auto puntual. */
  confirmedVehicleId?: string;
}

export interface Offer {
  id: string;
  partId: string;
  storeId: string;
  price: number;
  priceIncludesVat: boolean;
  code?: string;
  kind?: PartKind;
  fitment: Fitment;
  validityDays?: number;
  validUntil?: string;
  stock?: number;
  isDemo?: boolean;
  isManual?: boolean;
}

export interface ListItem {
  partId: string;
  quantity: number;
  note: string;
  required: boolean;
}

export interface OrderLine {
  partId: string;
  partName: string;
  storeId: string;
  quantity: number;
  unitPrice: number;
  code?: string;
}

export interface Order {
  id: string;
  vehicleId: string;
  createdAt: string;
  lines: OrderLine[];
  total: number;
  savings: number;
  delivery: DeliveryMode;
}

export type ReminderKind =
  | "permiso" | "soap" | "revision" | "mantencion" | "aceite" | "neumaticos" | "bateria";

export interface Reminder {
  id: string;
  vehicleId: string;
  kind: ReminderKind;
  enabled: boolean;
  /** YYYY-MM-DD, para recordatorios por fecha */
  dueDate?: string;
  /** Para recordatorios por kilometraje */
  everyKm?: number;
  lastKm?: number;
}

export interface Preferences {
  name: string;
  comuna: string;
  phone: string;
  email: string;
  workshop: string;
  favoriteStoreIds: string[];
  partKind: PartKind | "indiferente";
  maxBudget?: number;
  delivery: DeliveryMode;
  maxStores: MaxStores;
  sounds: boolean;
}

export interface HistoryEntry {
  id: string;
  vehicleId: string;
  title: string;
  detail: string;
}
