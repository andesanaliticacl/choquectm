"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import Select from "@/components/Select";
import { useApp } from "@/contexts/AppContext";
import { DemoTag, Empty, Header } from "@/components/ui";
import { catalog } from "@/mock/seed";
import { grossPrice } from "@/services/compat";
import { clp, fecha } from "@/utils/format";
import type { PartKind } from "@/types";

interface Draft { partId: string; price: number; iva: boolean; code: string; kind: PartKind }

const tabs = ["Recibidas", "Pendientes", "Vencidas"] as const;

export default function Cotizaciones() {
  const { vehicle, stores, offers, requests, items, addManualOffers, addParts, ensurePart, notify } = useApp();
  const [tab, setTab] = useState<(typeof tabs)[number]>("Recibidas");
  const [open, setOpen] = useState("");
  const [form, setForm] = useState({ storeId: "adriazola", partId: "parachoques", price: "", iva: true, code: "", dias: "", kind: "desconocido" });
  const [draft, setDraft] = useState<Draft[]>([]);
  const [error, setError] = useState("");

  const list = stores.flatMap((s) => {
    const own = offers.filter((o) => o.storeId === s.id);
    const req = requests.find((r) => r.storeId === s.id);
    if (!req && !own.length) return [];
    const vigencia = own.map((o) => o.validUntil).filter(Boolean).sort()[0];
    const estado = !own.length ? "Pendientes" : vigencia && new Date(vigencia) < new Date() ? "Vencidas" : "Recibidas";
    return [{ s, own, req, vigencia, estado }];
  });

  const nombre = (id: string) => catalog.find((c) => c.id === id)!.nombre;
  const current = (): Draft | null => {
    const price = Number(form.price);
    if (!Number.isInteger(price) || price <= 0) { setError("Ingresa el precio en pesos, mayor que 0."); return null; }
    return { partId: form.partId, price, iva: form.iva, code: form.code.trim(), kind: form.kind as PartKind };
  };
  const merge = (d: Draft) => [...draft.filter((x) => x.partId !== d.partId), d];

  function addToDraft(e: FormEvent) {
    e.preventDefault();
    const d = current();
    if (!d) return;
    setDraft(merge(d)); setError(""); setForm({ ...form, price: "", code: "" });
  }

  function save() {
    if (!vehicle) return setError("Primero guarda un vehículo.");
    let all = draft;
    // Si quedó una pieza escrita sin agregar, también se guarda.
    if (form.price) { const d = current(); if (!d) return; all = merge(d); }
    if (!all.length) return setError("Agrega al menos una pieza.");
    const now = new Date();
    addManualOffers(all.map((d) => ({
      storeId: form.storeId, partId: d.partId, price: d.price, priceIncludesVat: d.iva, code: d.code,
      kind: d.kind, origin: "manual", quotedAt: now.toISOString(),
      validUntil: form.dias ? new Date(now.getTime() + Number(form.dias) * 864e5).toISOString() : undefined,
      quotedFor: { marca: vehicle.marca, modelo: vehicle.modelo, anio: vehicle.anio, fase: vehicle.fase, motor: vehicle.motor },
    })));
    addParts(all.map((d) => ({ partId: d.partId })));
    setDraft([]); setError(""); setForm({ ...form, price: "", code: "" });
    setTab("Recibidas"); setOpen(form.storeId);
    notify(`Cotización guardada con ${all.length} pieza(s).`);
    scrollTo(0, 0);
  }
  const set = (change: Partial<typeof form>) => setForm({ ...form, ...change });
  const shown = list.filter((x) => x.estado === tab);

  return (
    <div>
      <Header title="Cotizaciones" sub="Seguimiento de lo que le pediste a cada tienda."><DemoTag /></Header>
      <div className="mb-3 flex gap-2">{tabs.map((t) => <button key={t} className={t === tab ? "btn-dark" : "btn-soft"} onClick={() => setTab(t)}>{t} ({list.filter((x) => x.estado === t).length})</button>)}</div>
      {!shown.length && <Empty text={`No hay cotizaciones ${tab.toLowerCase()}.`} />}
      {shown.map(({ s, own, req, vigencia, estado }) => (
        <section key={s.id} className="card mb-3">
          <button className="w-full text-left" aria-expanded={open === s.id} onClick={() => setOpen(open === s.id ? "" : s.id)}>
            <p className="font-extrabold">{s.nombre} <span className="text-xs text-petroleo-600">· {estado.slice(0, -1)}</span></p>
            <p className="text-xs text-petroleo-600">Solicitada: {req ? fecha(req.requestedAt) : "—"} · Respuesta: {req?.respondedAt ? fecha(req.respondedAt) : own.some((o) => o.origin === "colaborador") ? "Lista publicada" : own.length ? "Ingresada a mano" : "Sin respuesta"} · Vigencia: {vigencia ? fecha(vigencia) : "Por confirmar"}</p>
          </button>
          {open === s.id && (
            <div className="mt-2 border-t border-petroleo-100 pt-2 text-sm">
              {!own.length && <p>Sin precios todavía.</p>}
              {own.map((o) => <p key={o.partId} className="flex justify-between gap-2 py-0.5"><span>{catalog.find((c) => c.id === o.partId)!.nombre}{o.origin === "manual" && " (manual)"}{!items.some((i) => i.partId === o.partId) && " · no está en tu lista"}</span><b>{clp(grossPrice(o))}</b></p>)}
              <Link href="/comparador" className="btn-primary mt-2">Ver en el comparador</Link>
            </div>
          )}
        </section>
      ))}

      <form onSubmit={addToDraft} className="card mt-5" noValidate>
        <h2 className="mb-2 font-extrabold">Agregar cotización manual</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Select label="Tienda" value={form.storeId} options={stores.map((s): [string, string] => [s.id, s.nombre])} onChange={(storeId) => set({ storeId })} />
          <label><span className="label">Vigencia de la cotización (días)</span><input className="input" type="number" min={1} value={form.dias} onChange={(e) => set({ dias: e.target.value })} /></label>
        </div>
        <div className="mt-3 grid gap-3 rounded-xl bg-petroleo-50 p-3 sm:grid-cols-2 lg:grid-cols-5">
          <Select label="Pieza" value={form.partId} options={catalog.map((c): [string, string] => [c.id, c.nombre])} onChange={(partId) => set({ partId })} onCreate={(name) => set({ partId: ensurePart(name) })} />
          <label><span className="label">Precio</span><input className="input" type="number" min={1} value={form.price} onChange={(e) => set({ price: e.target.value })} /></label>
          <Select label="El precio es" value={form.iva ? "iva" : "neto"} options={[["iva", "Con IVA incluido"], ["neto", "Neto (se suma 19%)"]]} onChange={(v) => set({ iva: v === "iva" })} />
          <label><span className="label">Código</span><input className="input" value={form.code} onChange={(e) => set({ code: e.target.value })} /></label>
          <Select label="Tipo" value={form.kind} options={[["desconocido", "No informado"], ["original", "Original"], ["alternativo", "Alternativo"]]} onChange={(kind) => set({ kind })} />
          <button className="btn-dark sm:col-span-2 lg:col-span-5">+ Agregar pieza</button>
        </div>
        {!form.iva && Number(form.price) > 0 && <p className="mt-2 text-sm">Con IVA: <b>{clp(grossPrice({ price: Number(form.price), priceIncludesVat: false }))}</b></p>}
        {draft.length > 0 && (
          <ul className="mt-3 text-sm">
            {draft.map((d) => (
              <li key={d.partId} className="flex items-center justify-between gap-2 border-t border-petroleo-100 py-1.5">
                <span>{nombre(d.partId)}{d.code && ` · ${d.code}`}</span>
                <span className="flex items-center gap-3"><b>{clp(grossPrice({ price: d.price, priceIncludesVat: d.iva }))}</b>
                  <button type="button" className="text-xs font-bold text-alerta-600 underline" onClick={() => setDraft(draft.filter((x) => x.partId !== d.partId))}>Quitar</button></span>
              </li>
            ))}
          </ul>
        )}
        {error && <p className="mt-2 text-sm font-bold text-alerta-600">{error}</p>}
        <button type="button" className="btn-primary mt-3" onClick={save}>Guardar cotización{draft.length > 0 && ` (${draft.length})`}</button>
      </form>
    </div>
  );
}
