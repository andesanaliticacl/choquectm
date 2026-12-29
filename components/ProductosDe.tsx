"use client";
import Link from "next/link";
import Carrusel from "@/components/Carrusel";
import ProductCard from "@/components/ProductCard";
import { useApp } from "@/contexts/AppContext";
import { catalog } from "@/mock/seed";
import { buscarRepuestos, FILTROS } from "@/services/buscar";

/** Algunos repuestos de una tienda, primero los que tiene en stock. */
export default function ProductosDe({ tienda }: { tienda: string }) {
  const { offers, vehicle } = useApp();
  const todos = buscarRepuestos({ catalog, offers, auto: vehicle, q: "", f: { ...FILTROS, tienda }, seguidos: [] });
  if (!todos.length) return null;
  return (
    <section aria-labelledby="t-productos" className="mt-12">
      <div className="mb-4 flex items-center justify-between gap-3"><h2 id="t-productos" className="h2">Sus repuestos</h2><Link href={`/buscar?tienda=${tienda}`} className="btn-primary shrink-0">Ver los {todos.length}</Link></div>
      <Carrusel label="Repuestos de esta tienda">{todos.slice(0, 10).map((r) => <ProductCard key={r.p.id} {...r} />)}</Carrusel>
    </section>
  );
}
