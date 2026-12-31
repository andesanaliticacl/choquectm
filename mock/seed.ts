import { TIENDAS } from "@/config";
import { FECHA_PRECIOS_COROCA, PRECIOS_COROCA } from "@/data/precios-coroca";
import { FECHA_PRECIOS_ML, PRECIOS_COROCA_ML } from "@/data/precios-coroca-ml";
import { HISTORIAL_REAL } from "@/data/historial";
import { normalizar } from "@/utils/format";
import type { CatalogPart, ListItem, Offer, Preferences, PricePoint, QuoteRequest, Store, Vehicle } from "@/types";

/** Cada persona parte con el garage vacío. No pongas aquí autos reales: este código es público. */
export const vehicles: Vehicle[] = [];

export const stores: Store[] = [
  { id: "comauto", nombre: "Comauto", direccion: "Av. 10 de Julio 370, Santiago Centro", telefono: "+56 2 2510 4040", horario: "Por confirmar" },
  { id: "bolomey", nombre: "Bolomey", direccion: "Eyzaguirre 539, Santiago Centro", telefono: "+56 2 2347 0600", whatsapp: "+56 2 2347 0640", horario: "Por confirmar" },
  { id: "adriazola", nombre: "Adriazola", direccion: "Av. 10 de Julio 391, Santiago Centro", telefono: "+56 2 2350 3350", horario: "Por confirmar" },
];

TIENDAS.forEach((c) => stores.push({ id: c.id, nombre: c.nombre, direccion: c.direccion, telefono: c.ventas[0], whatsapp: c.ventas[0], horario: c.horario }));

const P = (id: string, nombre: string, zona: CatalogPart["zona"], size: CatalogPart["size"], aliases = ""): CatalogPart => ({ id, nombre, zona, size, aliases });
export const catalog: CatalogPart[] = [
  P("capo", "Capó", "Carrocería", "Necesita auto"),
  P("bisagra-izq", "Bisagra capó izquierda", "Carrocería", "Pequeña"),
  P("bisagra-der", "Bisagra capó derecha", "Carrocería", "Pequeña"),
  P("chapa", "Chapa de capó", "Carrocería", "Pequeña"),
  P("mascara", "Máscara", "Carrocería", "Voluminosa", "delantera"),
  P("frontal", "Frontal", "Carrocería", "Voluminosa", "completo delantero"),
  P("parachoques", "Parachoques delantero", "Carrocería", "Voluminosa"),
  P("tapabarro", "Tapabarro izquierdo", "Carrocería", "Voluminosa", "delantero"),
  P("optico-izq", "Óptico izquierdo", "Luces", "Mediana", "delantero LED foco"),
  P("optico-der", "Óptico derecho", "Luces", "Mediana", "delantero LED foco"),
  P("radiador", "Radiador", "Enfriamiento", "Mediana"),
  P("condensador", "Condensador", "Enfriamiento", "Mediana", "aire acondicionado"),
  P("electro", "Electroventilador", "Enfriamiento", "Mediana"),
  P("deposito", "Depósito hidráulico", "Dirección", "Mediana", "direccion"),
];

export const templates: Record<string, string[]> = {
  "Choque frontal": ["capo","bisagra-izq","bisagra-der","chapa","mascara","frontal","parachoques","tapabarro","optico-izq","optico-der","radiador","condensador","electro","deposito"],
  "Choque trasero": ["portalon","parachoques-tras","piloto-izq","piloto-der"],
  "Mantención": ["filtro-aceite","filtro-aire","bujias","pastillas"],
};
catalog.push(
  P("portalon", "Tapa de maleta", "Carrocería", "Necesita auto", "portalon trasero"),
  P("parachoques-tras", "Parachoques trasero", "Carrocería", "Voluminosa"),
  P("piloto-izq", "Foco trasero izquierdo", "Luces", "Mediana", "piloto"),
  P("piloto-der", "Foco trasero derecho", "Luces", "Mediana", "piloto"),
  P("filtro-aceite", "Filtro de aceite", "Mecánica", "Pequeña"),
  P("filtro-aire", "Filtro de aire", "Mecánica", "Pequeña"),
  P("bujias", "Juego de bujías", "Mecánica", "Pequeña"),
  P("pastillas", "Pastillas de freno delanteras", "Mecánica", "Pequeña", "frenos"),
);

export function listItem(vehicleId: string, partId: string): ListItem {
  const p = catalog.find((c) => c.id === partId)!;
  const lado = /-izq(uierd[oa])?(-|$)/.test(partId) || partId === "tapabarro" ? "Izquierdo" : /-der(ech[oa])?(-|$)/.test(partId) ? "Derecho" : "";
  return {
    id: `${vehicleId}-${partId}`, vehicleId, partId, nombre: p.nombre, zona: p.zona, size: p.size,
    cantidad: 1, lado, opcional: false, incluida: true,
    nota: partId.startsWith("bisagra") ? "Revisar con el mecánico si realmente hay que cambiarlas." : "",
  };
}

const target = { marca: "Renault", modelo: "Symbol", anio: 2018, fase: "Fase II", motor: "K7M" };
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 864e5);

export function seedOffers(now = new Date()): Offer[] {
  const O = (storeId: string, partId: string, price: number, code: string, extra: Partial<Offer> = {}): Offer => ({
    storeId, partId, price, code, priceIncludesVat: true, kind: "desconocido", quotedFor: target,
    quotedAt: now.toISOString(), origin: "demo", ...extra,
  });
  const vence = { validUntil: addDays(now, 2).toISOString() };
  const coroca: Offer[] = [...PRECIOS_COROCA, ...PRECIOS_COROCA_ML].map((p) => {
    const id = `coroca-${p.url ? "ml-" : ""}${normalizar(p.repuesto).replace(/[^a-z0-9]+/g, "-")}`;
    if (!catalog.some((c) => c.id === id)) catalog.push({ id, nombre: p.repuesto, zona: p.zona, size: "Pequeña", aliases: "" });
    return O("coroca", id, p.precio, "", {
      origin: "colaborador", quotedAt: `${p.url ? FECHA_PRECIOS_ML : FECHA_PRECIOS_COROCA}T12:00:00.000Z`, url: p.url, antes: p.antes, agotado: p.agotado, kind: p.original ? "original" : "desconocido",
      fits: { marca: p.marca, modelos: p.modelos, desde: p.desde, hasta: p.hasta },
    });
  });
  return [
    ...coroca,
    O("comauto", "capo", 115490, "651002659R"),
    O("comauto", "bisagra-izq", 14480, "654013159R"),
    O("comauto", "bisagra-der", 14480, "654009401R"),
    O("comauto", "chapa", 43300, "656011344R"),
    O("comauto", "mascara", 34870, "623105875R"),
    O("comauto", "frontal", 48230, "625044173R"),
    O("comauto", "optico-izq", 116600, "260609154R"),
    O("comauto", "optico-der", 116600, "260100437R"),
    O("comauto", "condensador", 44840, "921006454R"),
    O("comauto", "radiador", 59000, "214107326R"),
    O("bolomey", "capo", 138980, "R-12211A", vence),
    O("bolomey", "tapabarro", 43980, "R-259691A", vence),
    O("bolomey", "optico-izq", 126100, "R-21376", vence),
    O("bolomey", "optico-der", 126100, "R-21386", vence),
    O("bolomey", "radiador", 43700, "R-23777", { ...vence, quotedFor: { ...target, motor: "K9K" } }),
    O("bolomey", "condensador", 48800, "R-237516", vence),
    O("bolomey", "electro", 46800, "R-2079944", vence),
  ];
}

export const FACTORS = {
  sube: [0.86, 0.87, 0.88, 0.89, 0.9, 0.92, 0.91, 0.93, 0.95, 0.96, 0.98, 1],
  baja: [1.16, 1.15, 1.14, 1.12, 1.11, 1.1, 1.09, 1.07, 1.05, 1.04, 1.02, 1],
  estable: [0.99, 1.01, 1, 0.99, 1.01, 1, 1, 0.99, 1.01, 1, 0.99, 1],
};

/** Historial emulado: valores fijos; el último punto es el precio cotizado. */
export function seedHistory(offers: Offer[], now = new Date()): PricePoint[] {
  return offers.flatMap((o): PricePoint[] => {
    // Precios reales de un colaborador: solo lo visto, sin historial emulado.
    if (o.origin === "colaborador") return [
      ...HISTORIAL_REAL.filter((h) => h.partId === o.partId && h.storeId === o.storeId).map((h) => ({ ...h, date: `${h.date}T12:00:00.000Z`, origin: "colaborador" as const })),
      { partId: o.partId, storeId: o.storeId, price: o.price, date: o.quotedAt, origin: "colaborador" as const },
    ];
    const f = FACTORS[o.partId.startsWith("optico") ? "sube" : ["radiador", "condensador"].includes(o.partId) ? "baja" : "estable"];
    const points = f.map((factor, i) => ({
      partId: o.partId, storeId: o.storeId, origin: "demo" as const,
      date: new Date(Date.UTC(now.getFullYear(), now.getMonth() - (11 - i), 1, 12)).toISOString(),
      price: i === 11 ? o.price : Math.round((o.price * factor) / 10) * 10,
    }));
    return o.partId === "electro" && o.storeId === "bolomey" ? points.slice(-3) : points;
  });
}

export function seedRequests(now = new Date()): QuoteRequest[] {
  const t = now.toISOString();
  return [
    { id: "r1", storeId: "comauto", requestedAt: t, respondedAt: t },
    { id: "r2", storeId: "bolomey", requestedAt: t, respondedAt: t },
    { id: "r3", storeId: "adriazola", requestedAt: t },
  ];
}

export const preferences: Preferences = {
  nombre: "", comuna: "", telefono: "", correo: "", favoritas: [], taller: "",
  tipo: "indiferente", presupuesto: null, entrega: "Retirar", maxTiendas: null, notificaciones: false,
};
