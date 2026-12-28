"use client";
import { useState } from "react";
import { Copy, Share2 } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { copyText } from "@/components/ui";
import Select from "@/components/Select";
import { clp } from "@/utils/format";

/** Resumen de la compra, dentro de Mi lista. */
export default function Compra() {
  const { vehicle, items, stores, result, prefs, notify } = useApp();
  const [entrega, setEntrega] = useState<string>(prefs.entrega);
  if (!vehicle || !result.best.lines.length) return null;
  const item = (id: string) => items.find((i) => i.partId === id)!;
  const names = (ids: string[]) => ids.map((i) => item(i).nombre).join(", ");

  const resumen = () => [
    `Repuestos para ${vehicle.marca} ${vehicle.modelo} ${vehicle.anio} (${vehicle.patente})`,
    ...result.best.storeIds.flatMap((s) => [
      `\n${stores.find((x) => x.id === s)!.nombre}:`,
      ...result.best.lines.filter((l) => l.storeId === s).map((l) => `- ${l.cantidad} x ${item(l.partId).nombre} ${clp(l.total)}`),
    ]),
    `\nTotal: ${clp(result.best.total)} (IVA incluido, sin despacho)`,
    result.porVerificar.length ? `Por verificar: ${names(result.porVerificar.map((l) => l.partId))}` : "",
    result.pendientes.length ? `Pendientes de cotizar: ${names(result.pendientes)}` : "",
  ].filter(Boolean).join("\n");

  const copy = async () => notify((await copyText(resumen())) ? "Lista copiada." : "No se pudo copiar.");
  const share = async () => {
    if (navigator.share) { try { await navigator.share({ title: "Mi compra", text: resumen() }); } catch { /* el usuario canceló */ } }
    else await copy();
  };

  return (
    <section id="compra" className="card scroll-mt-28">
      <h2 className="mb-2 text-lg font-extrabold">Mi compra</h2>
      {result.best.storeIds.map((id) => {
        const s = stores.find((x) => x.id === id)!;
        const lines = result.best.lines.filter((l) => l.storeId === id);
        return (
          <details key={id} className="border-t border-petroleo-100 py-2 text-sm">
            <summary className="flex cursor-pointer justify-between gap-2"><span><b>{s.nombre}</b> · {lines.length} pieza(s)</span><b>{clp(lines.reduce((a, l) => a + l.total, 0))}</b></summary>
            <p className="mt-1 text-xs text-petroleo-600">{s.direccion} · {s.telefono} · Horario: {s.horario}</p>
            {lines.map((l) => <p key={l.partId} className="flex justify-between gap-2 py-0.5"><span>{l.cantidad} x {item(l.partId).nombre}</span><span>{clp(l.total)}</span></p>)}
          </details>
        );
      })}
      <div className="flex items-baseline justify-between border-t-2 border-petroleo-900 py-2"><b>Total</b><b className="text-2xl font-extrabold">{clp(result.best.total)}</b></div>
      <p className="text-xs text-petroleo-600">Ahorro: {clp(result.ahorro)}</p>
      {prefs.presupuesto !== null && result.best.total > prefs.presupuesto && <p className="text-sm font-bold text-alerta-600">Supera tu presupuesto de {clp(prefs.presupuesto)}.</p>}
      {result.porVerificar.length > 0 && <p className="mt-1 text-xs">⚠️ Por verificar: {names(result.porVerificar.map((l) => l.partId))}</p>}
      {result.pendientes.length > 0 && <p className="text-xs">Pendientes de cotizar: {names(result.pendientes)}</p>}
      {result.best.uncovered.length > 0 && <p className="text-xs">Fuera por el límite de tiendas: {names(result.best.uncovered)}</p>}
      {result.best.lines.some((l) => item(l.partId).size === "Necesita auto") && <p className="mt-2 rounded-xl bg-ambar-100 p-2 text-xs font-bold">Esta no cabe en la micro, panita. Pide despacho o un Uber XL.</p>}
      <Select className="mt-3" label="¿Cómo la recibes?" value={entrega} options={["Retirar", "Solicitar despacho", "Enviar al taller"]} onChange={setEntrega} />
      {entrega !== "Retirar" && <p className="mt-1 text-sm">Costo de despacho: <b>Por cotizar</b>{entrega === "Enviar al taller" && ` · Taller: ${prefs.taller || "agrégalo en Mi Garage → Mi perfil"}`}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <button className="btn-primary" onClick={copy}><Copy size={15} />Copiar para el mecánico</button>
        <button className="btn-soft" onClick={share}><Share2 size={15} />Compartir</button>
      </div>
    </section>
  );
}
