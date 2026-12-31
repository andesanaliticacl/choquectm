import { NextResponse } from "next/server";
import { desdeGetApi, leerVehiculo, limpiarPatente, patenteValida, type DatosPatente } from "@/services/patente";

/**
 * Las claves viven solo en el servidor (Vercel > Settings > Environment Variables). Basta una; si están las dos, se usa GetAPI,
 * que trae más datos del auto y ninguno del dueño. Sin clave, la app no ofrece esta opción.
 */
type Respuesta = { auto: DatosPatente } | { falta: "no-existe" | "en-revision" | "falla" };
const cabecera = (clave: string) => ({ headers: { "X-Api-Key": clave }, cache: "no-store" as const, signal: AbortSignal.timeout(8000) });

async function conGetApi(patente: string, clave: string): Promise<Respuesta> {
  const r = await fetch(`https://chile.getapi.cl/v1/vehicles/plate/${patente}`, cabecera(clave));
  const json = await r.json();
  const auto = json?.success ? leerVehiculo(desdeGetApi(json.data)) : null;
  if (auto) return { auto };
  return { falta: r.status !== 404 ? "falla" : json?.data?.retryable ? "en-revision" : "no-existe" };
}
async function conBoostr(patente: string, clave: string): Promise<Respuesta> {
  const r = await fetch(`https://api.boostr.cl/vehicle/${patente}.json`, cabecera(clave));
  const json = await r.json();
  const auto = json?.status === "success" ? leerVehiculo(json.data) : null;
  return auto ? { auto } : { falta: json?.code === "V-02" ? "no-existe" : "falla" };
}
function servicio(): ((patente: string) => Promise<Respuesta>) | null {
  const { GETAPI_KEY, BOOSTR_API_KEY } = process.env;
  if (GETAPI_KEY) return (p) => conGetApi(p, GETAPI_KEY);
  if (BOOSTR_API_KEY) return (p) => conBoostr(p, BOOSTR_API_KEY);
  return null;
}
export const dynamic = "force-dynamic";
export const GET = () => NextResponse.json({ activo: !!servicio() });

// Cada consulta se paga: freno básico por persona. Se reinicia con cada servidor nuevo, así que no reemplaza el tope del plan.
const MAXIMO = 5, VENTANA = 60 * 60 * 1000;
const usos = new Map<string, number[]>();
function excedido(ip: string): boolean {
  const ahora = Date.now();
  if (usos.size > 5000) usos.clear();
  const previos = (usos.get(ip) ?? []).filter((t) => ahora - t < VENTANA);
  if (previos.length >= MAXIMO) return true;
  usos.set(ip, [...previos, ahora]);
  return false;
}
const error = (mensaje: string, status: number) => NextResponse.json({ error: mensaje }, { status });

/** Va por POST para que la patente no quede en el historial ni en los enlaces. No se guarda. */
export async function POST(req: Request) {
  const consultar = servicio();
  if (!consultar) return error("La búsqueda por patente todavía no está disponible.", 503);
  const body = await req.json().catch(() => null);
  const patente = limpiarPatente(String(body?.patente ?? ""));
  if (!patenteValida(patente)) return error("Revisa la patente, por ejemplo ABCD12.", 400);
  if (excedido(req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local")) return error("Hiciste muchas búsquedas. Prueba en una hora o elige tu auto a mano.", 429);
  const r = await consultar(patente).catch((): Respuesta => ({ falta: "falla" }));
  if ("auto" in r) return NextResponse.json(r.auto);
  if (r.falta === "no-existe") return error("No encontramos esa patente. Elige tu auto a mano.", 404);
  if (r.falta === "en-revision") return error("Todavía no tenemos esa patente. Prueba más tarde o elige tu auto a mano.", 404);
  return error("No pudimos consultar la patente ahora. Elige tu auto a mano.", 502);
}
