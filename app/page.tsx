"use client";
import Link from "next/link";
import { LifeBuoy, Package, Scale, Store, Sparkles, Truck, Wrench } from "lucide-react";
import Carrusel from "@/components/Carrusel";
import { CATEGORIAS, urlCategoria } from "@/components/categorias";
import Colaboradores from "@/components/Colaboradores";
import Hero from "@/components/Hero";
import ProductCard from "@/components/ProductCard";
import Unete from "@/components/Unete";
import { TALLERES } from "@/config";
import { useApp } from "@/contexts/AppContext";
import { catalog } from "@/mock/seed";
import { buscarRepuestos, FILTROS } from "@/services/buscar";
import { SERVICIOS } from "@/services/servicios";

const VENTAJAS = [
  [Store, "Todo en uno", "Tiendas y talleres juntos", "/buscar"],
  [Scale, "Compara", "Precios lado a lado", "/comparar"],
  [LifeBuoy, "Emergencias", "Qué hacer si chocas", "/emergencia"],
] as const;
const ICONOS = { grua: Truck, traslado: Package, lavado: Sparkles };

export default function Inicio() {
  const { offers } = useApp();
  // Solo precios que una tienda publicó de verdad y con stock.
  const publicados = buscarRepuestos({ catalog, offers: offers.filter((o) => o.origin === "colaborador" && !o.agotado), auto: null, q: "", f: FILTROS, seguidos: [] }).filter((r) => r.ofertas.length);
  const taller = TALLERES[0];
  const servicio = "flex min-h-[88px] w-full items-center gap-4 rounded-lg bg-carta p-4 text-left hover:bg-petroleo-50";

  return (
    <>
      <Hero />
      <div className="mx-auto max-w-[1200px] px-4">
        <ul className="relative z-10 mx-auto -mt-12 grid w-full max-w-4xl grid-cols-3 divide-x divide-white/15 overflow-hidden rounded-lg bg-[#333131] text-white shadow-xl">
          {VENTAJAS.map(([Icon, t, d, href]) => <li key={t}><Link href={href} className="flex h-full flex-col items-center gap-1 px-1.5 py-2.5 text-center hover:bg-white/10 sm:flex-row sm:gap-3 sm:px-4 sm:py-3 sm:text-left"><Icon size={26} className="shrink-0 text-ambar-400" aria-hidden="true" /><span className="leading-tight sm:leading-snug"><b>{t}</b><span className="block text-white/80">{d}</span></span></Link></li>)}
        </ul>

        <section aria-labelledby="t-precios" className="mt-7 sm:mt-10">
          <div className="mb-3 sm:mb-4 flex items-center justify-between gap-3"><h2 id="t-precios" className="h2">Repuestos con precio</h2><Link href="/buscar" className="btn-primary shrink-0">Ver todos</Link></div>
          <Carrusel label="Repuestos con precio publicado">{publicados.map((r) => <ProductCard key={r.p.id} {...r} />)}</Carrusel>
        </section>

        <section aria-labelledby="t-categorias" className="mt-12">
          <h2 id="t-categorias" className="h2 mb-4">Categorías</h2>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
            {CATEGORIAS.map((c, i) => (
              <Link key={c.zona} href={urlCategoria(c.zona)} className={`group relative h-36 overflow-hidden rounded-lg sm:h-60 ${i < 2 ? "col-span-2 lg:col-span-3" : i === 4 ? "col-span-2" : "lg:col-span-2"} ${c.pieza ? "bg-[#e6e9ec] text-neutral-900" : "bg-[#24272b] text-white"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.foto} alt="" loading="lazy" className={`absolute transition-transform duration-300 group-hover:scale-105 ${c.pieza ? `bottom-3 right-3 object-contain object-right-bottom mix-blend-multiply ${i === 4 ? "h-[86%] w-1/2" : "h-[62%] w-[85%] sm:h-[72%]"}` : "inset-0 size-full object-cover"}`} />
                {!c.pieza && <span className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/25 to-transparent" />}
                <span className="absolute left-4 top-4 z-10 text-xl font-bold sm:left-6 sm:top-6 sm:text-[28px]">{c.zona}<span className="mt-2 block h-1 w-14 bg-ambar-400" /></span>
              </Link>
            ))}
          </div>
          <p className="mt-3 text-petroleo-600">Fotos: Repuestos Coroca y Garage Roberto Espinoza.</p>
        </section>

        <section aria-labelledby="t-servicios" className="mt-12">
          <h2 id="t-servicios" className="h2 mb-4">Servicios</h2>
          {taller && (
            <Link href="/servicios/taller" className="group mb-3 flex flex-col overflow-hidden rounded-lg bg-carta hover:bg-petroleo-50 sm:flex-row">
              <span className="block h-44 shrink-0 overflow-hidden sm:h-52 sm:w-80">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={taller.foto ?? taller.logo} alt={`Entrada de ${taller.nombre}`} loading="lazy" className="size-full object-cover transition-transform duration-300 group-hover:scale-105" />
              </span>
              <span className="flex flex-1 flex-col items-start justify-center gap-1 p-5">
                <b className="flex items-center gap-2 text-2xl"><Wrench size={24} className="text-ambar-500" />Taller mecánico</b>
                <span className="text-petroleo-600">Elige un taller colaborador: {TALLERES.map((t) => t.nombre).join(", ")}.</span>
                <span className="btn-primary mt-3 w-full sm:w-auto">Elegir taller</span>
              </span>
            </Link>
          )}
          <div className="grid gap-3 sm:grid-cols-3">
            {SERVICIOS.map((s) => { const Icon = ICONOS[s.id]; return <Link key={s.id} href={`/servicios/${s.id}`} className={servicio}><Icon size={30} className="shrink-0 text-ambar-500" /><span><b className="text-lg">{s.nombre}</b><span className="block text-petroleo-600">Próximamente</span></span></Link>; })}
          </div>
          <Link href="/emergencia" className="mt-3 flex min-h-14 items-center justify-between gap-3 rounded-lg border-l-4 border-red-600 bg-carta px-4 py-3 hover:bg-petroleo-50"><span><b className="text-lg">¿Chocaste?</b> <span className="text-petroleo-600">Qué hacer y a quién llamar.</span></span><span className="font-semibold underline">Ver pasos</span></Link>
        </section>

        <section aria-labelledby="t-tiendas" className="mt-12">
          <h2 id="t-tiendas" className="h2 mb-4">Colaboradores</h2>
          <Colaboradores />
          <div className="mt-4"><Unete /></div>
        </section>
      </div>
    </>
  );
}
