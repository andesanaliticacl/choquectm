import { NextResponse } from "next/server";
import { leerVehiculo, limpiarPatente, patenteValida } from "@/services/patente";

/** La clave vive solo en el servidor (Vercel > Settings > Environment Variables). Sin clave, la app no ofrece esta opción. */
const clave = () => process.env.BOOSTR_API_KEY ?? "";
export const dynamic = "force-dynamic";
export const GET = () => NextResponse.json({ activo: !!clave() });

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
  if (!clave()) return error("La búsqueda por patente todavía no está disponible.", 503);
  const body = await req.json().catch(() => null);
  const patente = limpiarPatente(String(body?.patente ?? ""));
  if (!patenteValida(patente)) return error("Revisa la patente, por ejemplo ABCD12.", 400);
  if (excedido(req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local")) return error("Hiciste muchas búsquedas. Prueba en una hora o elige tu auto a mano.", 429);
  try {
    const r = await fetch(`https://api.boostr.cl/vehicle/${patente}.json`, { headers: { "X-API-KEY": clave() }, cache: "no-store", signal: AbortSignal.timeout(8000) });
    const json = await r.json();
    const auto = json?.status === "success" ? leerVehiculo(json.data) : null;
    if (auto) return NextResponse.json(auto);
    if (json?.code === "V-02") return error("No encontramos esa patente. Elige tu auto a mano.", 404);
  } catch { /* cae al mensaje general */ }
  return error("No pudimos consultar la patente ahora. Elige tu auto a mano.", 502);
}
