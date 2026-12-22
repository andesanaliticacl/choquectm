/**
 * Datos de demostración, todos en un solo lugar.
 * Regla: lo que no se sabe queda ausente (la UI muestra "Por confirmar"), nunca inventado.
 */
import type { CategoryId, Fitment, HistoryEntry, ListItem, Offer, Part, Preferences, Reminder, Store, Vehicle } from "@/types";
import { defaultReminders } from "@/services/reminders";
import { today } from "@/utils/dates";

export const DEFAULT_WORKSHOP = "Garage Roberto Espinoza";
export const PARTNER_STORE_ID = "coroca";

/** Al publicar (`next build`), cada visitante parte sin auto y la patente del fundador no viaja en el código. */
const WITH_DEMO_CAR = process.env.NODE_ENV !== "production";

export const seedVehicles: Vehicle[] = !WITH_DEMO_CAR ? [] : [
  {
    id: "symbol", plate: "BBCD32", make: "Renault", model: "Symbol", version: "Zen 1.6", year: 2018,
    phase: "Fase II", engine: "K7M", color: "#8A5A35", workshop: DEFAULT_WORKSHOP,
  },
];

export const seedPreferences: Preferences = {
  name: WITH_DEMO_CAR ? "Pascual" : "", comuna: WITH_DEMO_CAR ? "Santiago" : "", phone: "", email: "", workshop: DEFAULT_WORKSHOP,
  favoriteStoreIds: [], partKind: "indiferente", delivery: "taller", maxStores: 2, sounds: false,
};

export const seedStores: Store[] = [
  { id: "coroca", name: "Repuestos Coroca", kind: "partner", isPartner: true },
  { id: "garage-re", name: "Garage Roberto Espinoza", kind: "taller", isPartner: true },
  { id: "comauto", name: "Comauto", kind: "tienda", isPartner: false, address: "Av. 10 de Julio 370, Santiago Centro", phone: "+56 2 2510 4040" },
  { id: "bolomey", name: "Bolomey", kind: "tienda", isPartner: false, address: "Eyzaguirre 539, Santiago Centro", phone: "+56 2 2347 0600", whatsapp: "56223470640" },
  { id: "adriazola", name: "Adriazola", kind: "tienda", isPartner: false, address: "Av. 10 de Julio 391, Santiago Centro", phone: "+56 2 2350 3350" },
];

export const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: "carroceria", label: "Carrocería" }, { id: "luces", label: "Luces" },
  { id: "enfriamiento", label: "Enfriamiento" }, { id: "frenos", label: "Frenos" },
  { id: "suspension", label: "Suspensión" }, { id: "direccion", label: "Dirección" },
  { id: "motor", label: "Motor" }, { id: "filtros", label: "Filtros y aceites" },
];

const HINGE_NOTE = "Revisar con el mecánico si realmente hay que cambiarlas.";

export const seedParts: Part[] = [
  { id: "capo", name: "Capó", zone: "Capó", category: "carroceria", size: "necesita-auto" },
  { id: "bisagra-izq", name: "Bisagra capó izquierda", zone: "Capó", category: "carroceria", size: "pequena", side: "izquierdo", defaultNote: HINGE_NOTE },
  { id: "bisagra-der", name: "Bisagra capó derecha", zone: "Capó", category: "carroceria", size: "pequena", side: "derecho", defaultNote: HINGE_NOTE },
  { id: "chapa", name: "Chapa capó", zone: "Capó", category: "carroceria", size: "pequena", keywords: ["cerradura"] },
  { id: "mascara", name: "Máscara", zone: "Frente", category: "carroceria", size: "voluminosa", keywords: ["parrilla", "rejilla"] },
  { id: "frontal", name: "Frontal completo", zone: "Frente", category: "carroceria", size: "voluminosa", keywords: ["marco", "panel"] },
  { id: "parachoques-del", name: "Parachoques delantero", zone: "Frente", category: "carroceria", size: "voluminosa", keywords: ["bumper", "defensa"] },
  { id: "tapabarro-izq", name: "Tapabarro izquierdo", zone: "Frente", category: "carroceria", size: "voluminosa", side: "izquierdo", keywords: ["guardafango"] },
  { id: "optico-izq", name: "Óptico izquierdo", zone: "Luces", category: "luces", size: "mediana", side: "izquierdo", keywords: ["foco", "faro", "led"] },
  { id: "optico-der", name: "Óptico derecho", zone: "Luces", category: "luces", size: "mediana", side: "derecho", keywords: ["foco", "faro", "led"] },
  { id: "radiador", name: "Radiador", zone: "Enfriamiento", category: "enfriamiento", size: "mediana" },
  { id: "condensador", name: "Condensador", zone: "Enfriamiento", category: "enfriamiento", size: "mediana", keywords: ["aire acondicionado"] },
  { id: "electroventilador", name: "Electroventilador", zone: "Enfriamiento", category: "enfriamiento", size: "mediana", keywords: ["ventilador"] },
  { id: "deposito", name: "Depósito hidráulico", zone: "Dirección", category: "direccion", size: "mediana", keywords: ["estanque"] },

  { id: "optico-izq-f1", name: "Óptico izquierdo (2014–2017)", zone: "Luces", category: "luces", size: "mediana", side: "izquierdo", keywords: ["foco", "faro"],
    fitment: { make: "Renault", model: "Symbol", years: { from: 2014, to: 2017 }, phases: ["Fase I"], engines: "ANY", side: "izquierdo" } },

  { id: "parachoques-tra", name: "Parachoques trasero", zone: "Parte trasera", category: "carroceria", size: "voluminosa", keywords: ["bumper"] },
  { id: "portalon", name: "Tapa de maleta", zone: "Parte trasera", category: "carroceria", size: "necesita-auto", keywords: ["portalón"] },
  { id: "foco-tra-izq", name: "Foco trasero izquierdo", zone: "Luces", category: "luces", size: "mediana", side: "izquierdo" },
  { id: "foco-tra-der", name: "Foco trasero derecho", zone: "Luces", category: "luces", size: "mediana", side: "derecho" },

  { id: "kit-mantencion", name: "Kit de mantención", zone: "Mantención", category: "filtros", size: "pequena", keywords: ["aceite", "filtros"] },
  { id: "filtro-aire", name: "Filtro de aire", zone: "Mantención", category: "filtros", size: "pequena" },
  { id: "aceite-motor", name: "Aceite de motor", zone: "Mantención", category: "filtros", size: "pequena" },
  { id: "pastillas", name: "Pastillas de freno delanteras", zone: "Frenos", category: "frenos", size: "pequena", optional: true, defaultNote: "Pide que midan el desgaste antes de cambiarlas." },
  { id: "amortiguadores", name: "Amortiguadores delanteros", zone: "Suspensión", category: "suspension", size: "mediana" },
  { id: "correa", name: "Kit de distribución", zone: "Motor", category: "motor", size: "pequena", keywords: ["correa"] },
];

export const TEMPLATES = [
  { id: "frontal", name: "Choque frontal", partIds: ["capo", "bisagra-izq", "bisagra-der", "chapa", "mascara", "frontal", "parachoques-del", "tapabarro-izq", "optico-izq", "optico-der", "radiador", "condensador", "electroventilador", "deposito"] },
  { id: "trasero", name: "Choque trasero", partIds: ["parachoques-tra", "portalon", "foco-tra-izq", "foco-tra-der"] },
  { id: "mantencion", name: "Mantención 10.000 km", partIds: ["kit-mantencion", "filtro-aire", "pastillas"] },
] as const;
export type TemplateId = (typeof TEMPLATES)[number]["id"];

const SYMBOL_2018: Fitment = { make: "Renault", model: "Symbol", quotedForYears: [2018], phases: ["Fase II"], engines: "ANY" };
const SYMBOL_2018_K7M: Fitment = { ...SYMBOL_2018, engines: undefined, quotedForEngines: ["K7M"] };

function quote(storeId: string, rows: [partId: string, price: number, code: string, fitment?: Fitment][], extra: Partial<Offer> = {}): Offer[] {
  return rows.map(([partId, price, code, fitment = SYMBOL_2018]) => ({
    id: `${storeId}-${partId}`, partId, storeId, price, priceIncludesVat: true, code,
    fitment: { ...fitment, side: seedParts.find((p) => p.id === partId)?.side }, ...extra,
  }));
}

export const seedOffers: Offer[] = [
  ...quote("comauto", [
    ["capo", 115_490, "651002659R"],
    ["bisagra-izq", 14_480, "654013159R"],
    ["bisagra-der", 14_480, "654009401R"],
    ["chapa", 43_300, "656011344R"],
    ["mascara", 34_870, "623105875R"],
    ["frontal", 48_230, "625044173R"],
    ["optico-izq", 116_600, "260609154R"],
    ["optico-der", 116_600, "260100437R"],
    ["condensador", 44_840, "921006454R", SYMBOL_2018_K7M],
    ["radiador", 59_000, "214107326R", SYMBOL_2018_K7M],
  ]),
  ...quote("bolomey", [
    ["capo", 138_980, "R-12211A"],
    ["tapabarro-izq", 43_980, "R-259691A"],
    ["optico-izq", 126_100, "R-21376"],
    ["optico-der", 126_100, "R-21386"],
    ["radiador", 43_700, "R-23777", { ...SYMBOL_2018, engines: undefined, quotedForEngines: ["K9K"] }],
    ["condensador", 48_800, "R-237516", SYMBOL_2018_K7M],
    ["electroventilador", 46_800, "R-2079944", SYMBOL_2018_K7M],
  ], { validityDays: 2 }),
  // Ofertas de demostración: precios redondos, siempre con etiqueta. No son precios de Coroca.
  ...quote(PARTNER_STORE_ID, [
    ["kit-mantencion", 40_000, "DEMO-1", { make: "Renault", model: "Symbol", years: "ANY", phases: "ANY", engines: ["K7M"] }],
    ["pastillas", 20_000, "DEMO-2", SYMBOL_2018],
    ["filtro-aire", 10_000, "DEMO-3", { make: "Renault", model: "Symbol", years: "ANY", phases: "ANY", engines: ["K7M"] }],
  ], { isDemo: true }),
  { id: "coroca-yaris", partId: "kit-mantencion", storeId: PARTNER_STORE_ID, price: 50_000, priceIncludesVat: true, code: "DEMO-4", isDemo: true,
    fitment: { make: "Toyota", model: "Yaris", years: "ANY", phases: "ANY", engines: "ANY" } },
];

export const seedLists: Record<string, ListItem[]> = {};
export const seedReminders = (): Reminder[] => seedVehicles.flatMap((v) => defaultReminders(v.id, today()));
export const seedHistory: HistoryEntry[] = !WITH_DEMO_CAR ? [] : [
  { id: "h1", vehicleId: "symbol", title: "Cotización por choque frontal", detail: "Precios de Comauto y Bolomey cargados." },
];

export const ACCESSORIES = [
  { id: "cubreasientos", name: "Cubre asientos", detail: "Revisa si tus asientos tienen airbag lateral.", universal: false },
  { id: "alfombras", name: "Alfombras de goma", detail: "La medida cambia según el modelo.", universal: false },
  { id: "cargador", name: "Cargador para el auto", detail: "Sirve en autos con toma de 12 V.", universal: true },
  { id: "kit-emergencia", name: "Kit de emergencia", detail: "Triángulos, chaleco reflectante y botiquín.", universal: true },
];

export const CAR_COLORS = [
  { name: "Blanco", hex: "#F4F4F0" }, { name: "Plateado", hex: "#B8BEC6" }, { name: "Gris", hex: "#6B7280" },
  { name: "Negro", hex: "#2B2F36" }, { name: "Rojo", hex: "#D13438" }, { name: "Azul", hex: "#2F6FD0" },
  { name: "Celeste", hex: "#7CC4EA" }, { name: "Verde", hex: "#3F8F5B" }, { name: "Café / bronce", hex: "#8A5A35" },
  { name: "Amarillo", hex: "#FFC503" },
];

export interface CatalogVersion { name: string; phase?: string; from: number; to: number; engines: string[] }

/** Opciones guiadas del onboarding. En todos los pasos existe "No lo sé". */
export const CAR_CATALOG: Record<string, Record<string, CatalogVersion[]>> = {
  Renault: {
    Symbol: [
      { name: "Fase I", phase: "Fase I", from: 2014, to: 2017, engines: ["K7M", "K4M", "K9K"] },
      { name: "Zen 1.6", phase: "Fase II", from: 2018, to: 2021, engines: ["K7M", "K4M", "K9K"] },
    ],
  },
  Chevrolet: { Sail: [{ name: "Sedán", from: 2011, to: 2024, engines: ["1.4", "1.5"] }] },
  Hyundai: { Accent: [{ name: "Sedán", from: 2011, to: 2024, engines: ["1.4", "1.6"] }] },
  Kia: { Morning: [{ name: "Hatchback", from: 2011, to: 2025, engines: ["1.0", "1.2"] }] },
  Suzuki: { Swift: [{ name: "Hatchback", from: 2011, to: 2025, engines: ["1.2", "1.4"] }] },
  Toyota: { Yaris: [{ name: "Sedán", from: 2010, to: 2025, engines: ["1.3", "1.5"] }, { name: "Hatchback / Sport", from: 2010, to: 2025, engines: ["1.3", "1.5"] }] },
};
