"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronDown, Copy, Mail, MessageCircle, Trash2 } from "lucide-react";
import Compra from "@/components/Compra";
import Select from "@/components/Select";
import { useApp } from "@/contexts/AppContext";
import { copyText, Empty, Header } from "@/components/ui";
import { catalog, templates } from "@/mock/seed";
import { parseList } from "@/services/parseList";
import { storeMessage } from "@/services/message";
import { clp } from "@/utils/format";
import type { Size, Zone } from "@/types";

const zones: Zone[] = ["Carrocería", "Luces", "Enfriamiento", "Dirección", "Mecánica", "Otros"];

export default function Lista() {
  const { vehicle, items, stores, result, applyTemplate, updateItem, removeItem, addParts, ensurePart, notify } = useApp();
  const [msg, setMsg] = useState<string | null>(null);
  const [open, setOpen] = useState("");
  const [paste, setPaste] = useState("");
  useEffect(() => {
    const ir = () => {
      if (location.hash === "#compra") document.getElementById("compra")?.scrollIntoView();
      // "Cotizar" desde la barra del auto: abre el mensaje listo para las tiendas.
      if (location.hash === "#cotizar" && vehicle && items.length) {
        setMsg(storeMessage(vehicle, items.filter((i) => i.incluida)));
        setTimeout(() => document.getElementById("mensaje")?.scrollIntoView(), 100);
      }
    };
    ir();
    window.addEventListener("hashchange", ir);
    return () => window.removeEventListener("hashchange", ir);
  }, [vehicle?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!vehicle) return <Empty text="Agrega tu auto para armar tu lista." href="/garage" cta="Agregar mi auto" />;
  const marcadas = items.filter((i) => i.incluida);
  const nuevas = parseList(paste);

  function cargar() {
    addParts(nuevas.map((l) => ({ partId: ensurePart(l.nombre), cantidad: l.cantidad })));
    notify(`${nuevas.length} pieza(s) cargadas en tu lista.`);
    setPaste("");
  }
  const precio = (partId: string) => {
    const l = result.best.lines.find((x) => x.partId === partId);
    if (l) return <span><b>{clp(l.total)}</b><span className="block text-xs text-petroleo-600">{stores.find((s) => s.id === l.storeId)!.nombre}</span></span>;
    const estado = result.porVerificar.some((x) => x.partId === partId) ? "Por verificar" : result.pendientes.includes(partId) ? "Sin cotización" : "—";
    return <span className="text-right text-xs text-petroleo-600">{estado}</span>;
  };

  return (
    <div>
      <Header title="Mi lista" sub={`${vehicle.marca} ${vehicle.modelo} ${vehicle.anio} · ${items.length} piezas`}>
        {Object.keys(templates).map((t) => <button key={t} className="btn-soft" onClick={() => { applyTemplate(t); notify(`Plantilla "${t}" agregada.`); }}>+ {t}</button>)}
      </Header>

      <div className="mb-3 grid gap-3 sm:grid-cols-2">
        <details className="card py-3">
          <summary className="cursor-pointer text-sm font-bold">Pegar mi propia lista</summary>
          <p className="my-2 text-xs text-petroleo-600">Una pieza por línea. Puedes indicar cantidad: “2 x Pastillas de freno”.</p>
          <textarea className="input h-28" aria-label="Lista de repuestos" placeholder={"Capó\n2 x Bisagra capó izquierda\nManilla puerta"} value={paste} onChange={(e) => setPaste(e.target.value)} />
          <button className="btn-primary mt-2" disabled={!nuevas.length} onClick={cargar}>Cargar {nuevas.length || ""} pieza(s)</button>
        </details>
        <div className="card py-3">
          <Select label="Agregar una pieza" value="" options={catalog.map((c): [string, string] => [c.id, c.nombre])}
            onChange={(partId) => { addParts([{ partId }]); notify("Pieza en tu lista."); }}
            onCreate={(name) => { addParts([{ partId: ensurePart(name) }]); notify("Pieza en tu lista."); }} />
        </div>
      </div>

      {!items.length ? <Empty text="Tu lista está vacía. Pega la tuya, elige una plantilla o busca repuestos." href="/buscar" cta="Buscar repuestos" /> : (
        <div className="grid items-start gap-3 lg:grid-cols-[1fr_360px]">
          <div className="card px-3 py-2">
            {zones.filter((z) => items.some((i) => i.zona === z)).map((z) => (
              <section key={z}>
                <h2 className="pt-2 text-xs font-bold text-petroleo-600">{z}</h2>
                {items.filter((i) => i.zona === z).map((i) => (
                  <div key={i.id} className={`border-b border-petroleo-50 py-1.5 text-sm ${i.incluida ? "" : "opacity-50"}`}>
                    <div className="flex flex-wrap items-center gap-2">
                      <input type="checkbox" aria-label={`Incluir ${i.nombre}`} className="h-5 w-5 shrink-0 accent-amber-500" checked={i.incluida} onChange={(e) => {
                        updateItem(i.id, { incluida: e.target.checked });
                        if (!e.target.checked && i.partId.startsWith("bisagra")) notify("Las bisagras después, cuando diga el mecánico.");
                      }} />
                      <button className="flex min-h-11 min-w-0 basis-[calc(100%-2.5rem)] items-center gap-1 text-left font-bold sm:flex-1 sm:basis-0" aria-expanded={open === i.id} onClick={() => setOpen(open === i.id ? "" : i.id)}>
                        <span className="truncate">{i.nombre}</span>{i.opcional && <span className="text-xs font-normal">(opcional)</span>}<ChevronDown size={14} className={`shrink-0 ${open === i.id ? "rotate-180" : ""}`} />
                      </button>
                      <input type="number" min={1} max={99} aria-label={`Cantidad de ${i.nombre}`} className="ml-7 h-11 w-16 rounded border border-petroleo-100 bg-carta px-2 sm:ml-0" value={i.cantidad} onChange={(e) => updateItem(i.id, { cantidad: Math.min(99, Math.max(1, Math.floor(Number(e.target.value)) || 1)) })} />
                      <div className="ml-auto w-28 shrink-0 text-right">{precio(i.partId)}</div>
                      <button aria-label={`Eliminar ${i.nombre}`} className="grid size-11 place-items-center text-alerta-600" onClick={() => removeItem(i.id)}><Trash2 size={20} /></button>
                    </div>
                    {open === i.id && (
                      <div className="mt-2 grid gap-2 rounded bg-petroleo-50 p-2 sm:grid-cols-3">
                        <Select label="Lado" value={i.lado} options={[["", "—"], ["Izquierdo", "Izquierdo"], ["Derecho", "Derecho"]]} onChange={(v) => updateItem(i.id, { lado: v as typeof i.lado })} />
                        <Select label="Prioridad" value={i.opcional ? "o" : "n"} options={[["n", "Necesaria"], ["o", "Opcional"]]} onChange={(v) => updateItem(i.id, { opcional: v === "o" })} />
                        <Select label="Tamaño" value={i.size} options={["Pequeña", "Mediana", "Voluminosa", "Necesita auto"]} onChange={(v) => updateItem(i.id, { size: v as Size })} />
                        <input className="input sm:col-span-3" placeholder="Nota (opcional)" aria-label={`Nota de ${i.nombre}`} value={i.nota} onChange={(e) => updateItem(i.id, { nota: e.target.value })} />
                      </div>
                    )}
                    {open !== i.id && i.nota && <p className="pl-7 text-xs text-petroleo-600">{i.nota}</p>}
                  </div>
                ))}
              </section>
            ))}
            <div className="flex flex-wrap gap-2 py-3">
              <button className="btn-dark" disabled={!marcadas.length} onClick={() => setMsg(storeMessage(vehicle, marcadas))}>Pedir cotización{marcadas.length > 0 && ` (${marcadas.length} ${marcadas.length === 1 ? "producto" : "productos"})`}</button>
              <Link href="/comparador" className="btn-soft">Comparar tienda por tienda</Link>
            </div>
          </div>
          <Compra />
        </div>
      )}

      {msg !== null && (
        <section id="mensaje" className="card mt-4 scroll-mt-40">
          <label><span className="label">Mensaje (puedes editarlo)</span><textarea className="input h-64" value={msg} onChange={(e) => setMsg(e.target.value)} /></label>
          <button className="btn-primary my-3" onClick={async () => notify((await copyText(msg)) ? "Mensaje copiado." : "No se pudo copiar. Selecciona el texto.")}><Copy size={15} />Copiar mensaje</button>
          {stores.map((s) => (
            <div key={s.id} className="flex flex-wrap items-center gap-2 border-t border-petroleo-50 py-2">
              <b className="min-w-24">{s.nombre}</b>
              {s.whatsapp
                ? <a className="btn-soft" target="_blank" rel="noreferrer" href={`https://wa.me/${s.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(msg)}`} onClick={() => notify("Se abrió WhatsApp. Recuerda enviar el mensaje.")}><MessageCircle size={15} />Enviar por WhatsApp</a>
                : <span className="text-xs text-petroleo-600">Sin WhatsApp registrado · {s.telefono}</span>}
              <a className="btn-soft" href={`mailto:?subject=${encodeURIComponent(`Cotización ${vehicle.marca} ${vehicle.modelo} ${vehicle.anio}`)}&body=${encodeURIComponent(msg)}`} onClick={() => notify("Se abrió el correo. Agrega la dirección de la tienda.")}><Mail size={15} />Enviar por correo</a>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
