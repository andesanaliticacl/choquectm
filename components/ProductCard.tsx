"use client";
import Link from "next/link";
import { Heart } from "lucide-react";
import { BotonComparar } from "@/components/Comparar";
import ProductImage from "@/components/ProductImage";
import { CompatBadge } from "@/components/ui";
import { useApp } from "@/contexts/AppContext";
import { autoDe, type Resultado } from "@/services/buscar";
import { clp } from "@/utils/format";

export function Guardar({ id, nombre }: { id: string; nombre: string }) {
  const { seguidos, seguir } = useApp();
  const si = seguidos.includes(id);
  return (
    <button type="button" aria-pressed={si} aria-label={`Guardar ${nombre}`} className="absolute right-0 top-0 z-10 grid size-12 place-items-center rounded-lg text-neutral-600" onClick={() => seguir(id)}>
      <Heart size={22} className={si ? "fill-red-600 text-red-600" : ""} />
    </button>
  );
}

/** Tarjeta de repuesto: igual en la portada y en el buscador. */
export default function ProductCard({ p, ofertas }: Resultado) {
  const { stores } = useApp();
  const mejor = ofertas[0];
  const tiendas = new Set(ofertas.map((x) => x.o.storeId)).size;
  const href = `/repuesto/${p.id}`;
  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-lg bg-carta">
      <Guardar id={p.id} nombre={p.nombre} />
      <Link href={href} tabIndex={-1} aria-hidden="true" className="block bg-white p-5"><ProductImage id={p.id} nombre={p.nombre} className="mx-auto h-32 w-full sm:h-40" /></Link>
      <div className="flex flex-1 flex-col p-3">
        <h3 className="line-clamp-3 text-lg font-bold leading-snug"><Link href={href} className="hover:underline">{p.nombre}</Link></h3>
        {mejor ? <>
          <p className="mt-2 leading-tight">{tiendas > 1 ? "Desde:" : "Precio:"}</p>
          <p className="text-2xl font-bold leading-tight">{clp(mejor.price)}</p>
          <p className="mt-1 text-petroleo-600">{tiendas > 1 ? `${tiendas} tiendas` : stores.find((x) => x.id === mejor.o.storeId)?.nombre}{mejor.o.origin === "demo" && " · Precio de ejemplo"}</p>
          {mejor.o.agotado ? <p className="mt-1 font-semibold text-alerta-600">Agotado</p>
            : mejor.compat ? <p className="mt-1"><CompatBadge estado={mejor.compat.estado} /></p>
            : autoDe(mejor.o) && <p className="mt-1 text-petroleo-600">Para {autoDe(mejor.o)}</p>}
        </> : <p className="mt-2 text-petroleo-600">Sin precio aún</p>}
        <div className="mt-auto pt-3"><Link href={href} className={`${mejor ? "btn-primary" : "btn-soft"} w-full`}>{mejor ? "Ver precios" : "Ver repuesto"}</Link><BotonComparar id={p.id} nombre={p.nombre} className="mt-2 w-full" /></div>
      </div>
    </article>
  );
}
