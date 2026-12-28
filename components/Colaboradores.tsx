"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, ExternalLink, MapPin, MessageCircle, Phone, Search, X } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import Link from "next/link";
import { COLABORADORES, MARCAS, type Colaborador } from "@/config";

const digitos = (t: string) => t.replace(/\D/g, "");

/** Pasarela de colaboradores: al tocar uno se abre su ficha. */
export default function Colaboradores() {
  const [ficha, setFicha] = useState<Colaborador | null>(null);
  const tarjeta = "flex h-16 w-56 shrink-0 items-center justify-center gap-2 rounded-xl px-3 text-left";
  // Se repite el grupo para que la cinta no quede con huecos aunque haya pocos colaboradores.
  const vueltas = Math.max(2, Math.ceil(4 / COLABORADORES.length));
  const grupo = (copia: boolean) => (
    <div className="flex gap-3 pr-3" aria-hidden={copia || undefined}>
      {Array.from({ length: vueltas }, (_, v) => [
        ...COLABORADORES.map((c) => (
          <button key={`${c.id}-${v}`} type="button" tabIndex={copia || v ? -1 : 0} onClick={() => setFicha(c)} className={`${tarjeta} border border-petroleo-100 bg-white text-slate-900 transition hover:border-ambar-500`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {c.logo && <img src={c.logo} alt="" className="h-11 w-16 rounded-lg bg-white object-contain" />}
            <span><b>{c.nombre}</b><span className="block text-xs text-slate-500">{c.detalle}</span></span>
          </button>
        )),
        <Link key={`suma-${v}`} tabIndex={copia || v ? -1 : 0} className={`${tarjeta} justify-center border-2 border-dashed border-ambar-500 text-sm font-bold`} href="/sumate?tipo=tienda">+ Suma tu tienda</Link>,
      ])}
    </div>
  );
  return (
    <>
      <div className="cinta overflow-hidden"><div className="cinta-pista flex w-max">{grupo(false)}{grupo(true)}</div></div>
      {ficha && <Ficha c={ficha} close={() => setFicha(null)} />}
    </>
  );
}

function Ficha({ c, close }: { c: Colaborador; close: () => void }) {
  const { setFiltroInicial, setBusqueda } = useApp();
  const router = useRouter();
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [close]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-neutral-900/60 text-left sm:items-center sm:p-4" onClick={close}>
      <div role="dialog" aria-modal="true" aria-label={c.nombre} onClick={(e) => e.stopPropagation()} className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-white p-5 text-petroleo-900 sm:rounded-2xl">
        <div className="flex items-start justify-between gap-3">
          <div><p className="label mb-0">Colaborador en marcha blanca</p><h2 className="text-xl font-extrabold">{c.nombre}</h2><p className="text-sm text-petroleo-600">{c.detalle}{c.tipo === "tienda" && ` · ${MARCAS.join(", ")}`}</p></div>
          <button type="button" autoFocus aria-label="Cerrar" className="btn-soft" onClick={close}><X size={17} /></button>
        </div>
        {c.logo && <img src={c.logo} alt="" className="mt-3 h-20 w-full rounded-xl border border-petroleo-100 bg-white object-contain" />}
        {!c.direccion && !c.horario && !c.ventas.length && <p className="mt-3 rounded-xl bg-ambar-100 p-3 text-sm font-bold">Estamos confirmando sus datos de contacto.</p>}
        <ul className="my-3 space-y-2 text-sm">
          {c.direccion && <li className="flex gap-2"><MapPin size={17} className="shrink-0 text-ambar-500" /><a className="underline" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.direccion)}`}>{c.direccion}</a></li>}
          {c.horario && <li className="flex gap-2"><Clock size={17} className="shrink-0 text-ambar-500" />{c.horario}</li>}
          {[...c.ventas.map((t) => ["Ventas", t]), ...(c.atencion ? [["Atención al cliente", c.atencion]] : [])].map(([tipo, tel]) => (
            <li key={tel} className="flex items-center gap-2"><Phone size={17} className="shrink-0 text-ambar-500" />
              <span className="flex-1">{tipo} <a className="font-bold underline" href={`tel:+${digitos(tel)}`}>{tel}</a></span>
              <a aria-label={`WhatsApp ${tel}`} className="btn-soft !min-h-9 !px-2" target="_blank" rel="noreferrer" href={`https://wa.me/${digitos(tel)}`}><MessageCircle size={15} /></a>
            </li>
          ))}
        </ul>
        <div className="grid gap-2 sm:grid-cols-2">
          {c.tipo === "tienda" && <button type="button" className="btn-primary" onClick={() => { setBusqueda(""); setFiltroInicial({ tienda: c.id }); router.push("/buscar"); }}><Search size={16} />Buscar sus repuestos</button>}
          {c.web
            ? <a className="btn-dark" target="_blank" rel="noreferrer" href={c.web}><ExternalLink size={16} />Ir a su página</a>
            : <button type="button" className="btn-soft" disabled>Página por confirmar</button>}
        </div>
      </div>
    </div>
  );
}
