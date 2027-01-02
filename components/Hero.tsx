/* eslint-disable @next/next/no-img-element */
"use client";
import Link from "next/link";
import { useApp } from "@/contexts/AppContext";

/** Portada en viñetas con fotos reales (taller de Garage Roberto Espinoza y un producto de Coroca) y el autito del logo. Los paneles se recortan en diagonal. */
export default function Hero() {
  const { vehicle, setCreator } = useApp();
  const panel = "absolute overflow-hidden";
  return (
    <section className="relative mx-auto max-w-[1200px] overflow-hidden bg-ambar-400 text-neutral-900">
      <div className="absolute inset-0 hidden sm:block" aria-hidden="true">
        <div className={`${panel} -right-px inset-y-0 left-[46%] bg-neutral-900 [clip-path:polygon(14%_0,100%_0,100%_100%,0_100%)]`} />
        <div className={`${panel} left-[47%] right-[27%] top-0 h-[49%] [clip-path:polygon(28%_0,100%_0,84%_100%,14%_100%)]`}><img src="/portada/reparacion.webp" alt="" className="absolute right-0 top-0 h-full w-[88%] object-cover" /></div>
        <div className={`${panel} -right-px top-0 h-[49%] w-[31%] bg-white [clip-path:polygon(17%_0,100%_0,100%_100%,3%_100%)]`}><img src="/productos/discos-freno-dongfeng-cargo-van-1-3-par.webp" alt="" className="absolute left-[18%] top-[5%] h-[48%] w-[70%] object-contain" /></div>
        {/* El choque va a la izquierda del cuadro: a la derecha lo taparía el logo. */}
        <div className={`${panel} -right-px bottom-0 left-[46%] h-[49.5%] bg-[#33363b] [clip-path:polygon(7%_0,100%_0,100%_100%,1%_100%)]`}><img src="/portada/choque.webp" alt="" className="absolute inset-y-0 left-0 h-full w-[57%] object-cover object-[50%_48%] [mask-image:linear-gradient(to_right,black_85%,transparent)]" /></div>
        <img src="/logo.png" alt="" className="absolute bottom-[13%] right-[3%] h-[62%] w-auto" />
      </div>
      <div className="relative px-5 pb-28 pt-6 sm:w-[47%] sm:px-10 sm:pb-24 sm:pt-12 lg:min-h-[430px] lg:pl-16 lg:pt-16">
        <h1 className="titular text-[44px] leading-[.95] sm:text-[48px] lg:text-[68px]">Compara antes de comprar</h1>
        <p className="mt-3 max-w-sm text-lg font-medium leading-snug sm:text-xl">Repuestos, tiendas y talleres que andan dispersos, en un solo lugar.</p>
        <img src="/portada/choque.webp" alt="" className="absolute bottom-0 right-0 h-44 w-[52%] object-cover object-[50%_45%] [clip-path:polygon(18%_0,100%_0,100%_100%,0_100%)] sm:hidden" />
        <div className="relative mt-4 sm:mt-5">
          {vehicle
            ? <Link href="/buscar" className="btn bg-neutral-900 text-white hover:bg-neutral-700">Repuestos para mi {vehicle.modelo}</Link>
            : <button className="btn bg-neutral-900 text-white hover:bg-neutral-700" onClick={() => setCreator("nuevo")}>Agregar mi auto</button>}
        </div>
      </div>
    </section>
  );
}
