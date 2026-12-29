"use client";
import { useState } from "react";
import { Area, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Minus, TrendingDown, TrendingUp, X } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { forecast, monthlySeries } from "@/services/priceForecast";
import { catalog } from "@/mock/seed";
import { clp, mesCorto } from "@/utils/format";

const COLORS: Record<string, string> = { comauto: "#2f97ad", bolomey: "#dc5f58", adriazola: "#9b7bf0", coroca: "#d99a00" };
const trendStyle = { Subiendo: ["text-alerta-600", TrendingUp], Bajando: ["text-ahorro-600", TrendingDown], Estable: ["text-petroleo-600", Minus] } as const;

/** Indicador (flecha + texto) que abre la ficha de historial. */
export function Trend({ partId, storeId }: { partId: string; storeId: string }) {
  const { history } = useApp();
  const [open, setOpen] = useState(false);
  const f = forecast(history.filter((p) => p.partId === partId && p.storeId === storeId));
  const [cls, Icon] = f ? trendStyle[f.tendencia] : (["text-petroleo-600", Minus] as const);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={`inline-flex min-h-11 items-center gap-1 text-xs font-bold underline-offset-2 hover:underline ${cls}`}>
        <Icon size={13} />{f ? f.tendencia : "Sin historial suficiente"} · ver historial
      </button>
      {open && <Sheet partId={partId} initial={storeId} onClose={() => setOpen(false)} />}
    </>
  );
}

function Sheet({ partId, initial, onClose }: { partId: string; initial: string; onClose: () => void }) {
  const { history, stores } = useApp();
  const [storeId, setStore] = useState(initial);
  const part = catalog.find((c) => c.id === partId)!;
  const series = stores.map((s) => ({ s, pts: monthlySeries(history.filter((p) => p.partId === partId && p.storeId === s.id)) })).filter((x) => x.pts.length);
  const pts = series.find((x) => x.s.id === storeId)!.pts;
  const f = forecast(pts);
  const prices = pts.map((p) => p.price);

  const rows = new Map<string, Record<string, number | number[] | string>>();
  series.forEach(({ s, pts }) => pts.forEach((p) => {
    const k = p.date.slice(0, 7);
    rows.set(k, { ...(rows.get(k) ?? { k, mes: mesCorto(p.date) }), [s.id]: p.price });
  }));
  if (f) {
    const last = pts[pts.length - 1];
    const lk = last.date.slice(0, 7);
    rows.set(lk, { ...rows.get(lk)!, proy: last.price, rango: [last.price, last.price] });
    const base = new Date(last.date);
    forecast(pts, [1, 2, 3])!.estimados.forEach((e) => {
      const d = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + e.meses, 1, 12)).toISOString();
      rows.set(d.slice(0, 7), { k: d.slice(0, 7), mes: mesCorto(d), proy: e.precio, rango: [e.min, e.max] });
    });
  }
  const data = [...rows.values()].sort((a, b) => String(a.k).localeCompare(String(b.k)));

  const seguridad = part.zona === "Luces" || part.zona === "Dirección" || /freno/i.test(part.nombre);
  const mensaje = !f ? "" : f.tendencia === "Estable" ? "El precio está tranquilo."
    : f.tendencia === "Subiendo" ? "Viene subiendo. Si la necesitas, no la dejes para después."
    : seguridad ? "Viene bajando, pero es una pieza de seguridad: cámbiala cuando corresponda." : "Viene bajando. Si no es urgente, puedes esperar.";

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/70 text-left text-sm font-normal text-petroleo-900 sm:items-center sm:p-4" onClick={onClose}>
      <div role="dialog" aria-label="Historial de precio" className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-lg bg-carta p-5 sm:rounded-lg" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3">
          <div><p className="label">Historial de precio</p><h2 className="text-xl font-bold">{part.nombre}</h2></div>
          <button type="button" className="btn-soft" onClick={onClose} aria-label="Cerrar"><X size={18} /></button>
        </div>
        <div className="my-3 flex flex-wrap gap-2">
          {series.map(({ s }) => <button type="button" key={s.id} className={s.id === storeId ? "btn-dark" : "btn-soft"} onClick={() => setStore(s.id)}>{s.nombre}</button>)}
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {([["Hoy", prices[prices.length - 1]], ["Mínimo", Math.min(...prices)], ["Máximo", Math.max(...prices)], ["Promedio 6 m", f?.promedio6]] as const).map(([l, v]) => (
            <div key={l} className="rounded bg-petroleo-50 p-2"><p className="label mb-0">{l}</p><p className="font-bold">{v ? clp(v) : "—"}</p></div>
          ))}
        </div>
        <div className="mt-3 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ left: 8, right: 8, top: 8 }}>
              <CartesianGrid stroke="#80808055" vertical={false} />
              <XAxis dataKey="mes" tick={{ fontSize: 14, fill: "#949494" }} />
              <YAxis tick={{ fontSize: 14, fill: "#949494" }} width={72} domain={["auto", "auto"]} tickFormatter={(v) => clp(v)} />
              <Tooltip contentStyle={{ color: "#1a1a1a", background: "#fff" }} formatter={(v, n) => [Array.isArray(v) ? `${clp(Number(v[0]))} – ${clp(Number(v[1]))}` : clp(Number(v)), n]} />
              <Legend wrapperStyle={{ fontSize: 16 }} />
              <Area dataKey="rango" name="Rango estimado" stroke="none" fill={COLORS[storeId]} fillOpacity={0.15} isAnimationActive={false} />
              {series.map(({ s }) => <Line key={s.id} dataKey={s.id} name={s.nombre} stroke={COLORS[s.id]} strokeWidth={s.id === storeId ? 3 : 1.5} dot={false} connectNulls isAnimationActive={false} />)}
              <Line dataKey="proy" name="Proyección" stroke={COLORS[storeId]} strokeWidth={3} strokeDasharray="6 5" dot={false} isAnimationActive={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        {f ? (
          <>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {f.estimados.map((e) => (
                <div key={e.meses} className="rounded border border-dashed border-petroleo-600 p-3">
                  <p className="label mb-0">En {e.meses} {e.meses === 1 ? "mes" : "meses"} (estimado)</p>
                  <p className="text-lg font-bold">{clp(e.precio)}</p><p className="text-xs text-petroleo-600">entre {clp(e.min)} y {clp(e.max)}</p>
                </div>
              ))}
            </div>
            <p className="mt-3 rounded bg-ambar-50 p-3 font-bold">{mensaje}</p>
          </>
        ) : <p className="mt-3 rounded bg-ambar-50 p-3 font-bold">Sin historial suficiente para estimar.</p>}
        <p className="mt-2 text-xs text-petroleo-600">Estimación basada en datos de demostración. No es una garantía de precio.</p>
      </div>
    </div>
  );
}
