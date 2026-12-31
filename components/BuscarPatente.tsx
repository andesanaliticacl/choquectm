"use client";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { patenteValida, type DatosPatente } from "@/services/patente";

/** Rellena el auto a partir de la patente. Solo aparece si el servidor tiene la consulta activada. */
export default function BuscarPatente({ inicial, onAuto }: { inicial: string; onAuto: (patente: string, d: DatosPatente) => void }) {
  const [activo, setActivo] = useState(false);
  const [patente, setPatente] = useState(inicial);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { fetch("/api/patente").then((r) => r.json()).then((d) => setActivo(!!d.activo)).catch(() => {}); }, []);
  if (!activo) return null;

  async function buscar() {
    if (!patenteValida(patente)) return setError("Revisa la patente, por ejemplo ABCD12.");
    setCargando(true); setError("");
    try {
      const r = await fetch("/api/patente", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ patente }) });
      const d = await r.json();
      if (r.ok) onAuto(patente, d); else setError(d.error);
    } catch { setError("Sin conexión. Elige tu auto a mano."); }
    setCargando(false);
  }

  return (
    <div className="mb-5 rounded-lg border-2 border-ambar-400 p-4">
      <label htmlFor="buscar-patente" className="text-xl font-bold">Escribe tu patente y lo llenamos por ti</label>
      <div className="mt-2 flex gap-2">
        <input id="buscar-patente" autoComplete="off" maxLength={9} placeholder="ABCD12" value={patente} className="min-w-0 flex-1 rounded bg-white px-3 text-center text-2xl font-bold tracking-widest text-slate-900 placeholder:text-slate-400"
          onChange={(e) => { setPatente(e.target.value.toUpperCase()); setError(""); }}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); buscar(); } }} />
        <button type="button" className="btn-primary" disabled={cargando} onClick={buscar}><Search size={18} />{cargando ? "Buscando" : "Buscar"}</button>
      </div>
      {error && <p role="alert" className="mt-2 font-semibold text-red-300">{error}</p>}
      <p className="mt-2 text-white/70">Solo pedimos los datos del auto, no los del dueño.</p>
    </div>
  );
}
