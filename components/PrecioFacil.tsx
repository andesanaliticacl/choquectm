"use client";
import { useState, type PointerEvent } from "react";
import { CircleCheck, Clock, Minus, ShoppingCart } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { catalog } from "@/mock/seed";
import { consejo, esSeguridad } from "@/services/consejo";
import { forecast, monthlySeries } from "@/services/priceForecast";
import { clp, mesCorto } from "@/utils/format";

const ICONO = { compra: ShoppingCart, espera: Clock, tranquilo: CircleCheck, "sin-datos": Minus };
const COLOR = { compra: "text-alerta-600", espera: "text-ahorro-600", tranquilo: "text-petroleo-900", "sin-datos": "text-petroleo-600" };

/** El precio de una pieza en una tienda, de un vistazo: una frase y una línea (antes, hoy y en 3 meses). */
export default function PrecioFacil({ partId, storeId, titulo }: { partId: string; storeId: string; titulo?: string }) {
  const { history, stores } = useApp();
  const [i, setI] = useState<number | null>(null);
  const part = catalog.find((c) => c.id === partId);
  if (!part) return null;
  const todos = history.filter((h) => h.partId === partId && h.storeId === storeId);
  // Lo real y lo de ejemplo nunca se mezclan en una misma línea.
  const reales = todos.filter((h) => h.origin !== "demo");
  const meses = monthlySeries(reales.length ? reales : todos);
  const f = forecast(meses, [1, 2, 3]);
  const c = consejo(f, meses.length, esSeguridad(part));
  const Icono = ICONO[c.tono];

  const pasado = meses.slice(-6).map((p) => ({ mes: mesCorto(p.date), precio: p.price }));
  const hoy = pasado.length - 1;
  const base = new Date(meses[meses.length - 1]?.date ?? Date.now());
  const puntos = [...pasado, ...(f?.estimados ?? []).map((e) => ({ mes: mesCorto(new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + e.meses, 1, 12)).toISOString()), precio: e.precio }))];
  const precios = puntos.map((p) => p.precio);
  // Al menos 20 % de rango, para que un cambio chico no parezca enorme.
  const medio = (Math.max(...precios) + Math.min(...precios)) / 2;
  const alto = Math.max(Math.max(...precios) - Math.min(...precios), medio * 0.2);
  const x = (n: number) => (n / (puntos.length - 1)) * 100;
  const y = (v: number) => 50 - ((v - medio) / alto) * 80;
  const linea = (desde: number, hasta: number) => puntos.slice(desde, hasta + 1).map((p, n) => `${x(desde + n)},${y(p.precio)}`).join(" ");
  const mover = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setI(Math.max(0, Math.min(puntos.length - 1, Math.round(((e.clientX - r.left) / r.width) * (puntos.length - 1)))));
  };
  const fin = puntos[puntos.length - 1];

  return (
    <article className="card">
      {titulo && <h3 className="text-lg font-bold leading-snug">{titulo}</h3>}
      {titulo && <p className="text-petroleo-600">{stores.find((s) => s.id === storeId)?.nombre}{!reales.length && " · Datos de ejemplo"}</p>}
      <p className={`mt-1 flex items-center gap-2 text-xl font-bold ${COLOR[c.tono]}`}><Icono size={22} className="shrink-0" aria-hidden="true" />{c.titulo}</p>
      <p className="text-petroleo-600">{c.detalle}</p>
      {f && <>
        <div className="relative mx-2 mt-4 h-24 touch-pan-y" onPointerMove={mover} onPointerDown={mover} onPointerLeave={() => setI(null)} aria-hidden="true">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full overflow-visible text-ambar-500">
            <polyline points={linea(0, hoy)} fill="none" stroke="currentColor" strokeWidth={3} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            <polyline points={linea(hoy, puntos.length - 1)} fill="none" stroke="currentColor" strokeWidth={3} strokeDasharray="3 6" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>
          {[...new Set([hoy, puntos.length - 1, ...(i === null ? [] : [i])])].map((n) => (
            <span key={n} className={`absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-ambar-500 ${n > hoy ? "bg-carta" : "bg-ambar-500"}`} style={{ left: `${x(n)}%`, top: `${y(puntos[n].precio)}%` }} />
          ))}
          {i !== null && <span className="pointer-events-none absolute -top-3 z-10 whitespace-nowrap rounded bg-petroleo-900 px-2 py-1 font-semibold text-fondo" style={{ left: `${x(i)}%`, transform: `translateX(-${x(i)}%)` }}>{puntos[i].mes}: {i > hoy && "cerca de "}{clp(puntos[i].precio)}</span>}
        </div>
        <dl className="mt-3 flex justify-between gap-2">
          <div><dt className="text-petroleo-600">{pasado[0].mes}</dt><dd className="font-bold">{clp(pasado[0].precio)}</dd></div>
          <div className="text-center"><dt className="text-petroleo-600">Último</dt><dd className="text-xl font-bold">{clp(pasado[hoy].precio)}</dd></div>
          <div className="text-right"><dt className="text-petroleo-600">En 3 meses (aprox.)</dt><dd className="font-bold">{clp(fin.precio)}</dd></div>
        </dl>
        <p className="mt-2 text-petroleo-600">La línea punteada es una estimación, no una promesa.</p>
      </>}
    </article>
  );
}
