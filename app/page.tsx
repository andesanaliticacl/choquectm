"use client";
import Link from "next/link";
import { Car, Scale, MessageCircle, Package, Sparkles, Truck, Wrench } from "lucide-react";
import Carrusel from "@/components/Carrusel";
import { CATEGORIAS, urlCategoria } from "@/components/categorias";
import Colaboradores, { FichaBoton } from "@/components/Colaboradores";
import Hero from "@/components/Hero";
import PartDrawing from "@/components/PartDrawing";
import ProductCard from "@/components/ProductCard";
import { COLABORADORES } from "@/config";
import { useApp } from "@/contexts/AppContext";
import { catalog } from "@/mock/seed";
import { buscarRepuestos, FILTROS } from "@/services/buscar";
import { SERVICIOS } from "@/services/servicios";

const VENTAJAS = [
  [Scale, "Compara tiendas", "El mismo repuesto, lado a lado"],
  [Car, "Para tu auto", "Revisa si le sirve antes de ir"],
  [MessageCircle, "Pide directo", "Le escribes tú a la tienda"],
] as const;
const FONDOS = ["bg-[#24272b] text-white", "bg-[#dfe3e7] text-neutral-900", "bg-[#17405e] text-white", "bg-[#e9e4da] text-neutral-900", "bg-[#7f241d] text-white"];
const ICONOS = { grua: Truck, traslado: Package, lavado: Sparkles };

export default function Inicio() {
  const { offers } = useApp();
  // Solo precios que una tienda publicó de verdad y con stock.
  const publicados = buscarRepuestos({ catalog, offers: offers.filter((o) => o.origin === "colaborador" && !o.agotado), auto: null, q: "", f: FILTROS, seguidos: [] }).filter((r) => r.ofertas.length);
  const taller = COLABORADORES.find((c) => c.tipo === "taller");
  const servicio = "flex min-h-[88px] w-full items-center gap-4 rounded-lg bg-carta p-4 text-left hover:bg-petroleo-50";

  return (
    <>
      <Hero />
      <div className="mx-auto max-w-[1200px] px-4">
        <ul className="relative z-10 mx-auto -mt-12 grid w-full max-w-4xl divide-y divide-white/15 rounded-lg bg-[#333131] text-white shadow-xl sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {VENTAJAS.map(([Icon, t, d]) => <li key={t} className="flex items-center gap-3 px-4 py-3"><Icon size={28} className="shrink-0 text-ambar-400" /><span className="leading-snug"><b>{t}</b><span className="block text-white/80">{d}</span></span></li>)}
        </ul>

        <section aria-labelledby="t-precios" className="mt-10">
          <div className="mb-4 flex items-center justify-between gap-3"><h2 id="t-precios" className="h2">Repuestos con precio</h2><Link href="/buscar" className="btn-primary shrink-0">Ver todos</Link></div>
          <Carrusel label="Repuestos con precio publicado">{publicados.map((r) => <ProductCard key={r.p.id} {...r} />)}</Carrusel>
        </section>

        <section aria-labelledby="t-categorias" className="mt-12">
          <h2 id="t-categorias" className="h2 mb-4">Categorías</h2>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
            {CATEGORIAS.map((c, i) => (
              <Link key={c.zona} href={urlCategoria(c.zona)} className={`group relative h-44 overflow-hidden rounded-lg sm:h-60 ${i < 2 ? "col-span-2 lg:col-span-3" : i === 4 ? "col-span-2" : "lg:col-span-2"} ${FONDOS[i]}`}>
                <span className="absolute left-4 top-4 z-10 text-xl font-bold sm:left-6 sm:top-6 sm:text-[28px]">{c.zona}<span className="mt-2 block h-1 w-14 bg-ambar-400" /></span>
                <span className="absolute inset-y-0 right-0 flex w-full items-end justify-end gap-1 p-3 transition-transform duration-300 group-hover:scale-105 sm:p-5">
                  {c.dibujos.map((d, j) => <PartDrawing key={d} nombre={d} className={`${i < 2 || i === 4 ? "h-[62%] sm:h-[72%]" : "h-[58%]"} ${j ? "hidden min-[420px]:block" : ""} w-auto min-w-0`} />)}
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section aria-labelledby="t-servicios" className="mt-12">
          <h2 id="t-servicios" className="h2 mb-4">Servicios</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {taller && <FichaBoton c={taller} className={servicio}><Wrench size={30} className="shrink-0 text-ambar-500" /><span><b className="text-lg">Taller mecánico</b><span className="block text-petroleo-600">{taller.nombre}</span></span></FichaBoton>}
            {SERVICIOS.map((s) => { const Icon = ICONOS[s.id]; return <Link key={s.id} href={`/servicios/${s.id}`} className={servicio}><Icon size={30} className="shrink-0 text-ambar-500" /><span><b className="text-lg">{s.nombre}</b><span className="block text-petroleo-600">Próximamente</span></span></Link>; })}
          </div>
          <Link href="/emergencia" className="mt-3 flex min-h-14 items-center justify-between gap-3 rounded-lg border-l-4 border-red-600 bg-carta px-4 py-3 hover:bg-petroleo-50"><span><b className="text-lg">¿Chocaste?</b> <span className="text-petroleo-600">Qué hacer y a quién llamar.</span></span><span className="font-semibold underline">Ver pasos</span></Link>
        </section>

        <section aria-labelledby="t-tiendas" className="mt-12">
          <h2 id="t-tiendas" className="h2 mb-4">Trabajan con nosotros</h2>
          <Colaboradores />
        </section>
      </div>
    </>
  );
}
