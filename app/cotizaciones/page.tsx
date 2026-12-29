"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import Select from "@/components/Select";
import { useApp } from "@/contexts/AppContext";
import { DemoTag, Empty, Header } from "@/components/ui";
import { catalog } from "@/mock/seed";
import { grossPrice } from "@/services/compat";
import { filaVacia, revisarFilas, totalFilas, type Fila } from "@/services/cotizacion";
import { clp, fecha } from "@/utils/format";
import type { PartKind } from "@/types";

const tabs = ["Recibidas", "Pendientes", "Vencidas"] as const;

export default function Cotizaciones() {
  const { vehicle, stores, offers, requests, items, addManualOffers, addParts, ensurePart, notify } = useApp();
  const [tab, setTab] = useState<(typeof tabs)[number]>("Recibidas");
  const [open, setOpen] = useState("");
  const [form, setForm] = useState({ storeId: "", iva: true, dias: "" });
  const [filas, setFilas] = useState<Fila[]>([filaVacia(1)]);
  const [error, setError] = useState("");

  const list = stores.flatMap((s) => {
    const own = offers.filter((o) => o.storeId === s.id);
    const req = requests.find((r) => r.storeId === s.id);
    if (!req && !own.length) return [];
    const vigencia = own.map((o) => o.validUntil).filter(Boolean).sort()[0];
    const estado = !own.length ? "Pendientes" : vigencia && new Date(vigencia) < new Date() ? "Vencidas" : "Recibidas";
    return [{ s, own, req, vigencia, estado }];
  });

  const editar = (key: number, change: Partial<Fila>) => setFilas((all) => all.map((f) => (f.key === key ? { ...f, ...change } : f)));
  // Si el repuesto ya está en la lista, parte con la cantidad que se pidió.
  const elegir = (key: number, partId: string) => editar(key, { partId, cantidad: String(items.find((i) => i.partId === partId)?.cantidad ?? 1) });
  const otra = () => setFilas((all) => [...all, filaVacia(Math.max(...all.map((f) => f.key)) + 1)]);
  const total = totalFilas(filas, form.iva);

  function save(e: FormEvent) {
    e.preventDefault();
    if (!vehicle) return setError("Primero guarda un vehículo.");
    if (!form.storeId) return setError("Elige la tienda que te cotizó.");
    const r = revisarFilas(filas);
    if ("error" in r) return setError(r.error);
    const now = new Date();
    addManualOffers(r.lineas.map((l) => ({
      storeId: form.storeId, partId: l.partId, price: l.price, priceIncludesVat: form.iva, code: l.code,
      kind: l.kind, origin: "manual", quotedAt: now.toISOString(),
      validUntil: Number(form.dias) > 0 ? new Date(now.getTime() + Number(form.dias) * 864e5).toISOString() : undefined,
      quotedFor: { marca: vehicle.marca, modelo: vehicle.modelo, anio: vehicle.anio, fase: vehicle.fase, motor: vehicle.motor },
    })));
    addParts(r.lineas.map((l) => ({ partId: l.partId, cantidad: l.cantidad })));
    setFilas([filaVacia(1)]); setError("");
    setTab("Recibidas"); setOpen(form.storeId);
    notify(`Cotización guardada con ${r.lineas.length} ${r.lineas.length === 1 ? "producto" : "productos"}.`);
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
            <p className="font-bold">{s.nombre} <span className="text-xs text-petroleo-600">· {estado.slice(0, -1)}</span></p>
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

      <form onSubmit={save} className="card mt-5" noValidate>
        <h2 className="h2 mb-3">Anotar una cotización</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <Select label="Tienda" value={form.storeId} options={stores.map((s): [string, string] => [s.id, s.nombre])} onChange={(storeId) => set({ storeId })} />
          <Select label="Los precios son" value={form.iva ? "iva" : "neto"} options={[["iva", "Con IVA incluido"], ["neto", "Neto (se suma 19%)"]]} onChange={(v) => set({ iva: v === "iva" })} />
          <label><span className="label">Días de vigencia (opcional)</span><input className="input" type="number" min={1} value={form.dias} onChange={(e) => set({ dias: e.target.value })} /></label>
        </div>
        {filas.map((f, n) => (
          <fieldset key={f.key} className="mt-4 border-t border-petroleo-100 pt-3">
            <legend className="sr-only">Producto {n + 1}</legend>
            <div className="flex min-h-12 items-center justify-between gap-3">
              <p className="text-lg font-bold">Producto {n + 1}</p>
              {filas.length > 1 && <button type="button" aria-label={`Quitar producto ${n + 1}`} className="inline-flex min-h-12 items-center gap-2 px-2 font-semibold text-alerta-600" onClick={() => setFilas(filas.filter((x) => x.key !== f.key))}><Trash2 size={18} />Quitar</button>}
            </div>
            <div className="grid grid-cols-[96px_1fr] gap-3 sm:grid-cols-[1fr_96px_160px]">
              <Select className="col-span-2 sm:col-span-1" label="Repuesto" value={f.partId} options={catalog.map((c): [string, string] => [c.id, c.nombre])} onChange={(partId) => elegir(f.key, partId)} onCreate={(name) => elegir(f.key, ensurePart(name))} />
              <label><span className="label">Cantidad</span><input className="input" type="number" min={1} value={f.cantidad} onChange={(e) => editar(f.key, { cantidad: e.target.value })} /></label>
              <label><span className="label">Precio por unidad</span><input className="input" type="number" min={1} value={f.price} onChange={(e) => editar(f.key, { price: e.target.value })} /></label>
            </div>
            <details className="mt-1">
              <summary className="flex min-h-12 cursor-pointer items-center underline">Código y tipo (opcional)</summary>
              <div className="grid gap-3 sm:grid-cols-2">
                <label><span className="label">Código</span><input className="input" value={f.code} onChange={(e) => editar(f.key, { code: e.target.value })} /></label>
                <Select label="Tipo" value={f.kind} options={[["desconocido", "No informado"], ["original", "Original"], ["alternativo", "Alternativo"]]} onChange={(kind) => editar(f.key, { kind: kind as PartKind })} />
              </div>
            </details>
          </fieldset>
        ))}
        <button type="button" className="btn-soft mt-3 w-full" onClick={otra}><Plus size={18} />Agregar otro producto</button>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-petroleo-100 pt-4">
          <p>Total con IVA<b className="block text-2xl">{clp(total)}</b></p>
          <button className="btn-primary w-full sm:w-auto">Guardar cotización</button>
        </div>
        {error && <p role="alert" className="mt-3 font-bold text-alerta-600">{error}</p>}
      </form>
    </div>
  );
}
