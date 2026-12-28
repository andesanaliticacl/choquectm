"use client";
import { useState } from "react";
import { useApp } from "@/contexts/AppContext";
import { Helmet, HelmetPicker } from "@/components/Helmet";
import { categoria, nivel, puntos } from "@/services/pilot";

/** Competidores INVENTADOS para mostrar cómo se vería el ranking. */
const EJEMPLOS = [
  { alias: "La Flecha", auto: "Gama nueva", pts: 940, casco: { color: "#2563eb", emblema: "⚡" } },
  { alias: "Don Turbo", auto: "Clásico", pts: 610, casco: { color: "#dc2626", emblema: "🔥" } },
  { alias: "Pana Veloz", auto: "Gama vigente", pts: 420, casco: { color: "#15803d", emblema: "🏁" } },
  { alias: "La Tuerca", auto: "Con historia", pts: 180, casco: { color: "#7c3aed", emblema: "⭐" } },
];

export default function PilotCard() {
  const { vehicle, vehicles, items, offers, solicitudes, prefs, updatePrefs } = useApp();
  const [edit, setEdit] = useState(false);
  const casco = prefs.casco ?? { color: "#dc2626", emblema: "🏁" };
  const pts = puntos({ autos: vehicles, piezas: items.length, cotizaciones: offers.filter((o) => o.origin === "manual").length, servicios: solicitudes.length, casco: !!prefs.casco });
  const n = nivel(pts);
  const alias = prefs.alias?.trim() || "Tú";
  const tabla = [...EJEMPLOS.map((e) => ({ ...e, yo: false })), { alias, auto: vehicle ? categoria(vehicle).nombre : "Sin auto", pts, casco, yo: true }].sort((a, b) => b.pts - a.pts);

  return (
    <div className="mb-4 grid gap-3 lg:grid-cols-2">
      <section className="rounded-3xl bg-panel p-4 text-white shadow-suave">
        <div className="flex items-center gap-3">
          <Helmet casco={casco} size={72} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-lg font-black">{alias}</p>
            <p className="text-sm font-extrabold text-ambar-300">Nivel {n.nombre} · {pts} pts</p>
            {vehicle && <p className="text-xs">{categoria(vehicle).icono} Tu {vehicle.modelo} es <b>{categoria(vehicle).nombre}</b></p>}
          </div>
        </div>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-ambar-400 transition-all" style={{ width: `${n.avance}%` }} /></div>
        <p className="mt-1 text-xs opacity-80">{n.siguiente ? `Te faltan ${n.faltan} pts para ${n.siguiente}. Suma completando tu ficha, cotizando y usando servicios.` : "Llegaste al nivel máximo."}</p>
        <button className="btn mt-2 !min-h-9 bg-white text-neutral-900" aria-expanded={edit} onClick={() => setEdit(!edit)}>{edit ? "Listo" : prefs.casco ? "Cambiar mi casco" : "Elegir mi casco (+50 pts)"}</button>
        {edit && (
          <div className="mt-3 rounded-2xl bg-white p-3 text-petroleo-900">
            <label className="label">Tu alias de piloto<input className="input mt-1" maxLength={18} value={prefs.alias ?? ""} onChange={(e) => updatePrefs({ alias: e.target.value })} /></label>
            <HelmetPicker value={casco} onChange={(c) => updatePrefs({ casco: c })} />
          </div>
        )}
        <p className="mt-2 text-[11px] opacity-60">La categoría es referencial (marca y año), no es una tasación.</p>
      </section>
      <section className="card">
        <h2 className="font-extrabold">🏆 Ranking de pilotos</h2>
        <p className="mb-2 text-xs text-petroleo-600">Vista previa: los demás pilotos son de ejemplo.</p>
        {tabla.map((p, i) => (
          <div key={p.alias + i} className={`flex items-center gap-2 rounded-xl px-2 py-1.5 text-sm ${p.yo ? "bg-ambar-100 font-extrabold" : ""}`}>
            <span className="w-6 font-black">{i + 1}°</span><Helmet casco={p.casco} size={30} />
            <span className="flex-1 truncate">{p.alias} <span className="text-xs font-normal text-petroleo-600">· {p.auto}</span></span><span>{p.pts}</span>
          </div>
        ))}
      </section>
    </div>
  );
}
