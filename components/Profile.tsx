"use client";
import { useState } from "react";
import Select from "@/components/Select";
import { useApp } from "@/contexts/AppContext";

export default function Profile() {
  const { prefs, stores, savePrefs, notify, reiniciar } = useApp();
  const [p, setP] = useState(prefs);
  const text = (k: "nombre" | "comuna" | "telefono" | "correo" | "taller", label: string) => (
    <label><span className="label">{label}</span><input className="input" type={k === "correo" ? "email" : "text"} value={p[k]} onChange={(e) => setP({ ...p, [k]: e.target.value })} /></label>
  );
  return (
    <form onSubmit={(e) => { e.preventDefault(); savePrefs(p); notify("Preferencias guardadas en este navegador."); }}>
      <p className="mb-3 text-sm text-petroleo-600">Tu auto, tu lista y tus preferencias quedan guardados en este navegador.</p>
      <div className="card grid gap-3 sm:grid-cols-2">
        {text("nombre", "Nombre")}{text("comuna", "Comuna")}{text("telefono", "Teléfono")}{text("correo", "Correo")}{text("taller", "Taller de confianza")}
        <Select label="Preferencia de repuesto" value={p.tipo} options={[["indiferente", "Indiferente"], ["original", "Original"], ["alternativo", "Alternativo"]]} onChange={(v) => setP({ ...p, tipo: v as typeof p.tipo })} />
        <label><span className="label">Presupuesto máximo</span><input className="input" type="number" min={0} value={p.presupuesto ?? ""} onChange={(e) => setP({ ...p, presupuesto: e.target.value ? Number(e.target.value) : null })} /></label>
        <Select label="Entrega preferida" value={p.entrega} options={["Retirar", "Solicitar despacho", "Enviar al taller"]} onChange={(v) => setP({ ...p, entrega: v as typeof p.entrega })} />
        <Select label="Máximo de tiendas por defecto" value={String(p.maxTiendas ?? "")} options={[["1", "1"], ["2", "2"], ["", "Sin límite"]]} onChange={(v) => setP({ ...p, maxTiendas: v ? Number(v) : null })} />
        <fieldset><legend className="label">Tiendas favoritas</legend>{stores.map((s) => <label key={s.id} className="mr-4 inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={p.favoritas.includes(s.id)} onChange={(e) => setP({ ...p, favoritas: e.target.checked ? [...p.favoritas, s.id] : p.favoritas.filter((x) => x !== s.id) })} />{s.nombre}</label>)}</fieldset>
        <label className="flex items-center gap-2 text-sm text-petroleo-600"><input type="checkbox" checked={p.notificaciones} onChange={(e) => setP({ ...p, notificaciones: e.target.checked })} />Notificaciones (Próximamente)</label>
      </div>
      <div className="mt-3 flex flex-wrap gap-2"><button className="btn-primary">Guardar</button>
        <button type="button" className="btn-soft text-alerta-600" onClick={() => { if (confirm("¿Borrar tus autos, listas y cotizaciones guardadas en este navegador?")) reiniciar(); }}>Borrar mis datos</button></div>
    </form>
  );
}
