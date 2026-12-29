"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { SERVICIOS } from "@/services/servicios";

/** Menú "Servicios" de la barra de categorías. */
export default function Servicios() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const fuera = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", fuera); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", fuera); document.removeEventListener("keydown", esc); };
  }, [open]);
  const item = "flex min-h-12 items-center rounded px-3 hover:bg-petroleo-50";
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex h-12 items-center gap-1 px-3 hover:text-ambar-400">Servicios<ChevronDown size={18} /></button>
      {open && (
        <div className="absolute right-0 z-40 w-64 rounded-lg border border-petroleo-100 bg-carta p-1 text-petroleo-900 shadow-xl">
          {SERVICIOS.map((s) => <Link key={s.id} href={`/servicios/${s.id}`} className={item}>{s.nombre}</Link>)}
          <Link href="/sumate" className={`${item} mt-1 border-t border-petroleo-100`}>Suma tu negocio</Link>
        </div>
      )}
    </div>
  );
}
