import type { HistoryEntry, ListItem, Offer, Order, Part, Preferences, Reminder, Store, Vehicle } from "@/types";

export interface VehicleRepository {
  list(): Promise<Vehicle[]>;
  save(vehicle: Vehicle): Promise<void>;
  /** Borra también su lista y recordatorios. */
  remove(id: string): Promise<void>;
  history(): Promise<HistoryEntry[]>;
}
export interface ProductRepository { listParts(): Promise<Part[]> }
export interface StoreRepository { list(): Promise<Store[]> }
export interface QuoteRepository {
  listOffers(): Promise<Offer[]>;
  addManualOffer(offer: Offer): Promise<void>;
  removeManualOffer(id: string): Promise<void>;
  /** Lista de piezas por id de auto */
  lists(): Promise<Record<string, ListItem[]>>;
  saveList(vehicleId: string, items: ListItem[]): Promise<void>;
}
export interface OrderRepository { list(): Promise<Order[]>; create(order: Order): Promise<void> }
export interface ReminderRepository { list(): Promise<Reminder[]>; save(reminders: Reminder[]): Promise<void> }
export interface PreferencesRepository { get(): Promise<Preferences>; save(preferences: Preferences): Promise<void> }

export interface Repositories {
  vehicles: VehicleRepository;
  products: ProductRepository;
  stores: StoreRepository;
  quotes: QuoteRepository;
  orders: OrderRepository;
  reminders: ReminderRepository;
  preferences: PreferencesRepository;
  /** Solo cuando los datos quedan guardados: borra todo lo de esta persona. */
  account?: { erase(): Promise<void> };
}
