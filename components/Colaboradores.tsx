import Link from "next/link";
import { COLABORADORES } from "@/config";

/** Tarjetas de colaboradores: cada una lleva a su página. */
export default function Colaboradores() {
  const tarjeta = "flex min-h-24 w-full items-center gap-4 rounded-lg p-4 text-left";
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {COLABORADORES.map((c) => (
        <Link key={c.id} href={`/colaboradores/${c.id}`} className={`${tarjeta} bg-white text-neutral-900 hover:bg-neutral-100`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {c.logo && <img src={c.logo} alt="" className="h-16 w-24 shrink-0 object-contain" />}
          <span><b className="text-lg leading-tight">{c.nombre}</b><span className="block text-neutral-600">{c.detalle}</span></span>
        </Link>
      ))}
      <Link className={`${tarjeta} justify-center border-2 border-dashed border-petroleo-100 font-semibold hover:bg-carta`} href="/sumate?tipo=tienda">Suma tu negocio</Link>
    </div>
  );
}
