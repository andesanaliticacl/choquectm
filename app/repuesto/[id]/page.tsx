"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ClipboardList, ExternalLink, MessageCircle } from "lucide-react";
import { BotonComparar } from "@/components/Comparar";
import ProductImage from "@/components/ProductImage";
import PrecioFacil from "@/components/PrecioFacil";
import { Trend } from "@/components/PriceHistory";
import { Guardar } from "@/components/ProductCard";
import { urlCategoria } from "@/components/categorias";
import { CompatBadge, Empty } from "@/components/ui";
import { TIENDAS } from "@/config";
import { FOTOS } from "@/data/fotos";
import { useApp } from "@/contexts/AppContext";
import { catalog } from "@/mock/seed";
import { autoDe, ofertasDe } from "@/services/buscar";
import { bajada } from "@/services/ofertas";
import { clp, fecha } from "@/utils/format";

export default function Repuesto() {
  const { id } = useParams<{ id: string }>();
  const { vehicle, offers, stores, items, history, addPart, notify, setCreator } = useApp();
  const p = catalog.find((c) => c.id === id);
  if (!p) return <Empty text="No encontramos ese repuesto." href="/buscar" cta="Ver repuestos" />;
  const ofertas = ofertasDe(p, offers, vehicle);
  const mejor = ofertas[0];
  const enLista = items.some((i) => i.partId === p.id);

  return (
    <div>
      <nav aria-label="Ruta" className="mb-3 flex flex-wrap items-center gap-2 text-petroleo-600"><Link className="inline-flex min-h-11 items-center hover:underline" href="/buscar">Repuestos</Link>/<Link className="inline-flex min-h-11 items-center hover:underline" href={urlCategoria(p.zona)}>{p.zona}</Link></nav>
      <div className="grid items-start gap-6 lg:grid-cols-[420px_1fr]">
        <figure className="relative rounded-lg bg-white p-8 text-neutral-600"><Guardar id={p.id} nombre={p.nombre} /><ProductImage id={p.id} nombre={p.nombre} className="mx-auto h-56 w-full lg:h-72" /><figcaption className="text-center">{FOTOS[p.id] ? `Foto: ${FOTOS[p.id].de}` : "Dibujo referencial"}</figcaption></figure>
        <div className="min-w-0">
          <h1 className="h1">{p.nombre}</h1>
          {mejor ? <p className="mt-3 text-4xl font-bold">{clp(mejor.price)}</p> : <p className="mt-3 text-2xl font-semibold text-petroleo-600">Sin precio aún</p>}
          {mejor && <p className="text-petroleo-600">{mejor.o.agotado ? "Último precio publicado, IVA incluido" : "IVA incluido"}</p>}
          {mejor && !vehicle && autoDe(mejor.o) && <p className="mt-3">Para <b>{autoDe(mejor.o)}</b></p>}
          <div className="mt-5 flex flex-wrap gap-2">
            {vehicle
              ? <button className="btn-primary" disabled={enLista} onClick={() => { addPart(p.id); notify("Agregado a tu lista."); }}><ClipboardList size={18} />{enLista ? "Ya está en tu lista" : "Agregar a mi lista"}</button>
              : <button className="btn-primary" onClick={() => setCreator("nuevo")}>Agregar mi auto para saber si le sirve</button>}
            {enLista && <Link href="/lista" className="btn-soft">Ver mi lista</Link>}
            <BotonComparar id={p.id} nombre={p.nombre} />
          </div>

          {mejor && <><h2 className="mb-2 mt-8 text-2xl font-bold">¿Compro ahora o espero?</h2><PrecioFacil partId={p.id} storeId={mejor.o.storeId} /></>}

          <h2 className="mb-2 mt-8 text-2xl font-bold">Precios por tienda</h2>
          {!ofertas.length && <p className="card text-petroleo-600">Ninguna tienda ha publicado este precio todavía.</p>}
          <ul className="overflow-hidden rounded-lg bg-carta">
            {ofertas.map(({ o, price, compat }) => {
              const c = TIENDAS.find((t) => t.id === o.storeId);
              const real = o.origin !== "demo";
              const baja = real && bajada(history.filter((h) => h.origin !== "demo"), p.id, o.storeId);
              return (
                <li key={o.storeId} className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-petroleo-100 p-4 last:border-0">
                  <div className="min-w-[180px] flex-1">
                    <p className="text-lg font-bold">{c ? <Link href={`/colaboradores/${c.id}`} className="underline">{c.nombre}</Link> : stores.find((s) => s.id === o.storeId)?.nombre}</p>
                    <p className="text-petroleo-600">{o.origin === "colaborador" ? `Precio ${o.url ? "en Mercado Libre, " : ""}visto el ${fecha(o.quotedAt)}` : o.origin === "manual" ? `Lo anotaste el ${fecha(o.quotedAt)}` : "Precio de ejemplo"}</p>
                    {compat && <div className="mt-1"><CompatBadge estado={compat.estado} />{compat.estado !== "verde" && <p className="text-petroleo-600">{compat.motivo}</p>}</div>}
                    {real && history.filter((h) => h.partId === p.id && h.storeId === o.storeId).length > 1 && <Trend partId={p.id} storeId={o.storeId} />}
                  </div>
                  <div><p className="text-2xl font-bold">{clp(price)}</p>{o.agotado && <p className="font-semibold text-alerta-600">Agotado</p>}{o.antes && <p className="text-petroleo-600">Antes <s>{clp(o.antes)}</s></p>}{baja && <p className="font-semibold text-ahorro-600">Bajó {baja.pct}%</p>}</div>
                  {o.url && <a className="btn-primary w-full sm:w-auto" target="_blank" rel="noreferrer" href={o.url}><ExternalLink size={18} />Ver en Mercado Libre</a>}
                  {c && <a className={`${o.url ? "btn-soft" : "btn-primary"} w-full sm:w-auto`} target="_blank" rel="noreferrer" href={`https://wa.me/${c.ventas[0].replace(/\D/g, "")}?text=${encodeURIComponent(`Hola ${c.nombre}, me interesa: ${p.nombre}. ${o.agotado ? "¿Cuándo llega?" : "¿Lo tienen?"}`)}`}><MessageCircle size={18} />{o.agotado ? "Preguntar cuándo llega" : "Pedir por WhatsApp"}</a>}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
