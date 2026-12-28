"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { SERVICIOS } from "@/services/servicios";

/** Botón "Servicios" con menú desplegable. */
export default function Servicios() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  return (
    <div className="fixed right-3 top-3 z-30">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="inline-flex items-center gap-1 rounded-full bg-ambar-400 px-3 py-1.5 text-xs font-extrabold text-neutral-900 shadow-suave">Servicios<ChevronDown size={14} /></button>
      {open && (
        <div className="absolute right-0 mt-1 w-60 rounded-2xl border border-petroleo-100 bg-white p-1 text-petroleo-900 shadow-lg">
          <Link href="/emergencia" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-alerta-600 hover:bg-alerta-50"><span aria-hidden="true">🚨</span>¿Chocaste? Qué hacer</Link>
          {SERVICIOS.map((s) => <Link key={s.id} href={`/servicios/${s.id}`} onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold hover:bg-petroleo-50"><span aria-hidden="true">{s.icono}</span>{s.nombre}</Link>)}
          <Link href="/sumate" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl border-t border-petroleo-100 px-3 py-2.5 text-sm font-bold hover:bg-petroleo-50"><span aria-hidden="true">➕</span>Suma tu negocio</Link>
        </div>
      )}
    </div>
  );
}
