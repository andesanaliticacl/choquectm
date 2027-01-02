"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Check, Scale, X } from "lucide-react";
import ProductImage from "@/components/ProductImage";
import { useApp } from "@/contexts/AppContext";
import { catalog } from "@/mock/seed";
import { MAX_COMPARAR } from "@/services/comparar";

/** Agrega o quita un producto de la comparación. */
export function BotonComparar({ id, nombre, className = "" }: { id: string; nombre: string; className?: string }) {
  const { comparados, comparar } = useApp();
  const si = comparados.includes(id);
  return (
    <button type="button" aria-pressed={si} aria-label={`Comparar ${nombre}`} onClick={() => comparar(id)} className={`btn-soft ${si ? "!border-ambar-500" : ""} ${className}`}>
      {si ? <Check size={18} aria-hidden="true" /> : <Scale size={18} aria-hidden="true" />}{si ? "Comparando" : "Comparar"}
    </button>
  );
}

const LUGARES = /^\/($|buscar|repuesto|colaboradores)/;
export const useBandeja = () => { const path = usePathname(); return useApp().comparados.length > 0 && LUGARES.test(path); };

/** Barra fija con lo elegido para comparar. */
export function Bandeja() {
  const { comparados, comparar } = useApp();
  if (!useBandeja()) return null;
  const faltan = comparados.length < 2;
  return (
    <section aria-label="Productos para comparar" className="fixed inset-x-0 bottom-[57px] z-20 border-t-2 border-ambar-400 bg-carta lg:bottom-0">
      <div className="mx-auto flex max-w-[1200px] items-center gap-2 px-3 py-2 sm:px-4">
        <ul className="flex gap-2">
          {comparados.map((id) => {
            const nombre = catalog.find((c) => c.id === id)?.nombre ?? "";
            return <li key={id}><button type="button" aria-label={`Quitar ${nombre}`} title={`Quitar ${nombre}`} onClick={() => comparar(id)} className="relative block size-12 rounded bg-white p-1"><ProductImage id={id} nombre={nombre} className="h-full w-full" /><span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-neutral-900 text-white"><X size={13} /></span></button></li>;
          })}
        </ul>
        <p className="hidden flex-1 text-petroleo-600 sm:block">{faltan ? "Elige otro producto para comparar." : `${comparados.length} de ${MAX_COMPARAR} elegidos.`}</p>
        <Link href="/comparar" className="btn-primary ml-auto"><Scale size={18} aria-hidden="true" />Comparar ({comparados.length})</Link>
      </div>
    </section>
  );
}
