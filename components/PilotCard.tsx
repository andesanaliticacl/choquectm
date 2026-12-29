"use client";
import { useState } from "react";
import { useApp } from "@/contexts/AppContext";
import { Helmet, HelmetPicker } from "@/components/Helmet";
import { categoria, nivel, puntos } from "@/services/pilot";

export default function PilotCard() {
  const { vehicle, vehicles, items, offers, solicitudes, prefs, updatePrefs } = useApp();
  const [edit, setEdit] = useState(false);
  const casco = prefs.casco ?? { color: "#dc2626", emblema: "🏁" };
  const pts = puntos({ autos: vehicles, piezas: items.length, cotizaciones: offers.filter((o) => o.origin === "manual").length, servicios: solicitudes.length, casco: !!prefs.casco });
  const n = nivel(pts);
  const alias = prefs.alias?.trim() || "Tú";

  return (
    <div className="my-4">
      <section className="rounded-lg bg-panel p-4 text-white">
        <div className="flex items-center gap-3">
          <Helmet casco={casco} size={72} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-lg font-bold">{alias}</p>
            <p className="text-sm font-bold text-ambar-300">Nivel {n.nombre} · {pts} pts</p>
            {vehicle && <p className="text-xs">Tu {vehicle.modelo} es <b>{categoria(vehicle).nombre}</b></p>}
          </div>
        </div>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-ambar-400 transition-all" style={{ width: `${n.avance}%` }} /></div>
        <p className="mt-1 text-xs opacity-80">{n.siguiente ? `Te faltan ${n.faltan} pts para ${n.siguiente}. Suma completando tu ficha, cotizando y usando servicios.` : "Llegaste al nivel máximo."}</p>
        <button className="btn-soft mt-2 text-petroleo-900" aria-expanded={edit} onClick={() => setEdit(!edit)}>{edit ? "Listo" : prefs.casco ? "Cambiar mi casco" : "Elegir mi casco (+50 pts)"}</button>
        {edit && (
          <div className="mt-3 rounded-lg bg-carta p-3 text-petroleo-900">
            <label className="label">Tu alias de piloto<input className="input mt-1" maxLength={18} value={prefs.alias ?? ""} onChange={(e) => updatePrefs({ alias: e.target.value })} /></label>
            <HelmetPicker value={casco} onChange={(c) => updatePrefs({ casco: c })} />
          </div>
        )}
        <p className="mt-2 text-xs opacity-80">La categoría es referencial (marca y año), no es una tasación.</p>
      </section>
    </div>
  );
}
