"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** Fila que se desliza con el dedo o con las flechas. */
export default function Carrusel({ children, label }: { children: ReactNode[]; label: string }) {
  const ref = useRef<HTMLUListElement>(null);
  const [borde, setBorde] = useState({ izq: true, der: false });
  const medir = () => { const e = ref.current; if (e) setBorde({ izq: e.scrollLeft < 8, der: e.scrollLeft + e.clientWidth > e.scrollWidth - 8 }); };
  useEffect(() => { medir(); window.addEventListener("resize", medir); return () => window.removeEventListener("resize", medir); }, []);
  const mover = (d: number) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.8, behavior: "smooth" });
  const flecha = "absolute top-[38%] z-10 hidden size-12 place-items-center rounded-full bg-ambar-400 text-neutral-900 shadow-lg hover:bg-ambar-300 sm:grid";
  return (
    <div className="relative">
      {!borde.izq && <button type="button" aria-label="Ver anteriores" className={`${flecha} -left-3`} onClick={() => mover(-1)}><ChevronLeft /></button>}
      <ul ref={ref} aria-label={label} onScroll={medir} className="sin-barra flex snap-x gap-4 overflow-x-auto">
        {children.map((c, i) => <li key={i} className="w-[210px] shrink-0 snap-start sm:w-[220px]">{c}</li>)}
      </ul>
      {!borde.der && <button type="button" aria-label="Ver más" className={`${flecha} -right-3`} onClick={() => mover(1)}><ChevronRight /></button>}
    </div>
  );
}
