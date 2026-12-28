/** Envío a Supabase (solo inserciones). La clave "anon/publishable" es pública por diseño; nunca uses la secreta. */
const URL_BASE = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const conectado = () => !!(URL_BASE && KEY);

export async function insertar(tabla: "pilotos" | "solicitudes", fila: Record<string, unknown>): Promise<boolean> {
  if (!conectado()) return false;
  try {
    const r = await fetch(`${URL_BASE!.replace(/\/+$/, "")}/rest/v1/${tabla}`, {
      method: "POST",
      headers: { apikey: KEY!, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(fila),
    });
    return r.ok;
  } catch { return false; }
}
