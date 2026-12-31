"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import Select from "@/components/Select";
import { useApp } from "@/contexts/AppContext";
import { CompatBadge, DemoTag, Empty, Header } from "@/components/ui";
import PrecioFacil from "@/components/PrecioFacil";
import { Trend } from "@/components/PriceHistory";
import { evaluateCompat, grossPrice } from "@/services/compat";
import { clp, fecha } from "@/utils/format";

export default function Comparador() {
  const { vehicle, items, stores, offers, result, maxTiendas, setMaxTiendas, updateItem, notify } = useApp();
  if (!vehicle || !items.length) return <Empty text="Arma tu lista para comparar precios." href="/lista" cta="Ir a mi lista" />;
  const name = (id: string) => items.find((i) => i.partId === id)?.nombre ?? id;
  const store = (id: string) => stores.find((s) => s.id === id)!.nombre;
  // La tienda elegida para cada pieza; si no hay, la más barata que podría servirle.
  const elegidas = items.filter((i) => i.incluida).flatMap((i) => {
    const storeId = result.best.lines.find((l) => l.partId === i.partId)?.storeId
      ?? offers.filter((o) => o.partId === i.partId && evaluateCompat(o, vehicle, i.zona).estado !== "rojo").sort((a, b) => Number(!!a.agotado) - Number(!!b.agotado) || grossPrice(a) - grossPrice(b))[0]?.storeId;
    return storeId ? [{ i, storeId }] : [];
  });

  return (
    <div>
      <Header title="Comparador" sub="Precios con IVA incluido."><DemoTag />
        <div className="flex items-center gap-2 text-sm font-bold">Máximo de tiendas
          <Select className="w-40 font-normal" ariaLabel="Máximo de tiendas" value={String(maxTiendas ?? "")} options={[["1", "1"], ["2", "2"], ["", "Sin límite"]]} onChange={(v) => setMaxTiendas(v ? Number(v) : null)} />
        </div>
      </Header>

      <section className="rounded-lg bg-panel p-5 text-white">
        <p className="text-sm text-white/80">Mejor combinación</p>
        <motion.p key={result.best.total} initial={{ scale: 0.95, opacity: 0.4 }} animate={{ scale: 1, opacity: 1 }} className="text-4xl font-bold text-ambar-300">{clp(result.best.total)}</motion.p>
        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          <span>Ahorro <b className="text-ambar-300">{clp(result.ahorro)}</b></span>
          <span>{result.best.storeIds.length} tienda(s)</span>
          <span>{new Set(result.porVerificar.map((l) => l.partId)).size} por verificar</span>
          <span>{result.pendientes.length} pendiente(s)</span>
        </div>
        <p className="mt-1 text-xs text-white/80">Cálculo: en las mismas piezas, precio de la tienda más cara que las cubre menos el de esta combinación.</p>
        <Link href="/lista#compra" className="btn-primary mt-3">Ver mi compra</Link>
      </section>

      {elegidas.length > 0 && <>
        <h2 className="mb-2 mt-6 text-2xl font-bold">¿Compro ahora o espero?</h2>
        <div className="grid items-start gap-3 md:grid-cols-2">{elegidas.map(({ i, storeId }) => <PrecioFacil key={i.id} partId={i.partId} storeId={storeId} titulo={i.nombre} />)}</div>
        <h2 className="mt-6 text-2xl font-bold">Todas las tiendas</h2>
      </>}

      <p className="mb-1 mt-5 text-xs text-petroleo-600 lg:hidden">Desliza la tabla para ver todas las tiendas →</p>
      <div className="card mt-2 overflow-x-auto p-0 lg:mt-5">
        <table className="w-full min-w-[720px] text-sm">
          <thead><tr className="border-b border-petroleo-100 text-left">
            <th className="sticky left-0 z-10 w-44 bg-carta p-3">Repuesto</th>
            {stores.map((s) => <th key={s.id} className="p-3">{s.nombre}</th>)}
          </tr></thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.id} className={`border-b border-petroleo-50 align-top ${i.incluida ? "" : "opacity-50"}`}>
                <th className="sticky left-0 bg-carta p-3 text-left">
                  {i.nombre}<span className="block text-xs font-normal text-petroleo-600">x{i.cantidad}</span>
                  <button className="min-h-11 text-left font-medium text-petroleo-600 underline" onClick={() => {
                    updateItem(i.id, { incluida: !i.incluida });
                    if (i.incluida && i.partId.startsWith("bisagra")) notify("Las bisagras después, cuando diga el mecánico.");
                  }}>{i.incluida ? "Quitar de la compra" : "Reincorporar"}</button>
                </th>
                {stores.map((s) => {
                  const o = offers.find((o) => o.storeId === s.id && o.partId === i.partId);
                  if (!o) return <td key={s.id} className="p-3 text-petroleo-600">Sin cotización</td>;
                  const c = evaluateCompat(o, vehicle, i.zona);
                  const unit = grossPrice(o);
                  const chosen = result.best.lines.some((l) => l.partId === i.partId && l.storeId === s.id);
                  const vencida = !!o.validUntil && new Date(o.validUntil) < new Date();
                  return (
                    <td key={s.id} className={`p-3 ${chosen ? "bg-ahorro-50" : ""}`}>
                      <p className="text-base font-bold">{clp(unit)}{i.cantidad > 1 && <span className="text-xs font-bold"> · total {clp(unit * i.cantidad)}</span>}</p>
                      {chosen && <p className="text-xs font-bold text-ahorro-600">Elegida</p>}
                      {o.agotado && <p className="text-xs font-bold text-alerta-600">Agotado</p>}
                      <CompatBadge estado={c.estado} />
                      {c.estado !== "verde" && <p className="max-w-48 text-xs">{c.motivo}</p>}
                      <p className="text-xs text-petroleo-600">{o.code || "Sin código"} · {o.kind === "desconocido" ? "Tipo no informado" : o.kind}</p>
                      <p className={`text-xs ${vencida ? "font-bold text-alerta-600" : "text-petroleo-600"}`}>{o.validUntil ? `${vencida ? "Vencida" : "Vigente hasta"} ${fecha(o.validUntil)}` : "Vigencia por confirmar"}</p>
                      <Trend partId={i.partId} storeId={s.id} />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <section className="card"><h2 className="font-bold">Por verificar</h2>
          {result.porVerificar.length ? result.porVerificar.map((l) => <p key={l.partId + l.storeId} className="mt-1 text-sm">{name(l.partId)} · {store(l.storeId)} · <b>{clp(l.total)}</b>. No entra en la compra hasta confirmar.</p>) : <p className="text-sm">Nada pendiente de verificar.</p>}
        </section>
        <section className="card"><h2 className="font-bold">Pendientes de cotizar</h2>
          {result.pendientes.length ? <><p className="text-sm">{result.pendientes.map(name).join(", ")}.</p></> : <p className="text-sm">Todo cotizado.</p>}
          {result.best.uncovered.length > 0 && <p className="mt-2 text-sm font-bold text-alerta-600">Fuera por el límite de tiendas: {result.best.uncovered.map(name).join(", ")}.</p>}
        </section>
      </div>

      <h2 className="mb-2 mt-5 font-bold">Comprando en una sola tienda</h2>
      {result.singleStore.every((s) => s.missing.length) && <p className="mb-2 text-sm font-bold text-alerta-600">Ninguna tienda cubre toda la lista por sí sola.</p>}
      <div className="grid gap-3 md:grid-cols-2">
        {result.singleStore.map((s) => (
          <div key={s.storeId} className="card"><p className="font-bold">{store(s.storeId)} · {clp(s.total)}</p>
            <p className="text-sm">Cubre {s.lines.length} pieza(s).</p>
            {s.missing.length > 0 && <p className="text-xs text-petroleo-600">No cubre: {s.missing.map(name).join(", ")}.</p>}
          </div>
        ))}
      </div>
      <p className="card mt-3 text-sm font-bold">Costos de despacho por cotizar.</p>
    </div>
  );
}
