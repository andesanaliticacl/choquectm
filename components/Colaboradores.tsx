"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, ExternalLink, MapPin, MessageCircle, Phone, Search, X } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { COLABORADORES, MARCAS, type Colaborador } from "@/config";

const digitos = (t: string) => t.replace(/\D/g, "");

/** Botón que abre la ficha de un colaborador. */
export function FichaBoton({ c, className, children }: { c: Colaborador; className?: string; children: ReactNode }) {
  const [abierta, setAbierta] = useState(false);
  return <><button type="button" className={className} onClick={() => setAbierta(true)}>{children}</button>{abierta && <Ficha c={c} close={() => setAbierta(false)} />}</>;
}

export default function Colaboradores() {
  const tarjeta = "flex min-h-24 w-full items-center gap-4 rounded-lg p-4 text-left";
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {COLABORADORES.map((c) => (
        <FichaBoton key={c.id} c={c} className={`${tarjeta} bg-white text-neutral-900 hover:bg-neutral-100`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {c.logo && <img src={c.logo} alt="" className="h-16 w-24 shrink-0 object-contain" />}
          <span><b className="text-lg leading-tight">{c.nombre}</b><span className="block text-neutral-600">{c.detalle}</span></span>
        </FichaBoton>
      ))}
      <Link className={`${tarjeta} justify-center border-2 border-dashed border-petroleo-100 font-semibold hover:bg-carta`} href="/sumate?tipo=tienda">Suma tu negocio</Link>
    </div>
  );
}

function Ficha({ c, close }: { c: Colaborador; close: () => void }) {
  const router = useRouter();
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [close]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 text-left sm:items-center sm:p-4" onClick={close}>
      <div role="dialog" aria-modal="true" aria-label={c.nombre} onClick={(e) => e.stopPropagation()} className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-lg bg-carta p-5 text-petroleo-900 sm:rounded-lg">
        <div className="flex items-start justify-between gap-3">
          <div><p className="label mb-0">Colaborador en marcha blanca</p><h2 className="text-xl font-bold">{c.nombre}</h2><p className="text-sm text-petroleo-600">{c.detalle}{c.tipo === "tienda" && ` · ${MARCAS.join(", ")}`}</p></div>
          <button type="button" autoFocus aria-label="Cerrar" className="btn-soft" onClick={close}><X size={17} /></button>
        </div>
        {c.logo && <img src={c.logo} alt="" className="mt-3 h-24 w-full rounded bg-white object-contain p-2" />}
        {!c.direccion && !c.horario && !c.ventas.length && <p className="mt-3 rounded bg-ambar-100 p-3 text-sm font-bold">Estamos confirmando sus datos de contacto.</p>}
        <ul className="my-3 space-y-2 text-sm">
          {c.direccion && <li className="flex gap-2"><MapPin size={17} className="shrink-0 text-ambar-500" /><a className="underline" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.direccion)}`}>{c.direccion}</a></li>}
          {c.horario && <li className="flex gap-2"><Clock size={17} className="shrink-0 text-ambar-500" />{c.horario}</li>}
          {[...c.ventas.map((t) => ["Ventas", t]), ...(c.atencion ? [["Atención al cliente", c.atencion]] : [])].map(([tipo, tel]) => (
            <li key={tel} className="flex items-center gap-2"><Phone size={17} className="shrink-0 text-ambar-500" />
              <span className="flex-1">{tipo} <a className="font-bold underline" href={`tel:+${digitos(tel)}`}>{tel}</a></span>
              <a aria-label={`WhatsApp ${tel}`} className="btn-soft !px-3" target="_blank" rel="noreferrer" href={`https://wa.me/${digitos(tel)}`}><MessageCircle size={15} /></a>
            </li>
          ))}
        </ul>
        <div className="grid gap-2 sm:grid-cols-2">
          {c.tipo === "tienda" && <button type="button" className="btn-primary" onClick={() => { router.push(`/buscar?tienda=${c.id}`); }}><Search size={16} />Buscar sus repuestos</button>}
          {c.web
            ? <a className="btn-dark" target="_blank" rel="noreferrer" href={c.web}><ExternalLink size={16} />Ir a su página</a>
            : <button type="button" className="btn-soft" disabled>Página por confirmar</button>}
        </div>
      </div>
    </div>
  );
}
