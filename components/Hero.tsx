"use client";
import Link from "next/link";
import { CarDrawing } from "@/components/CarDrawing";
import PartDrawing from "@/components/PartDrawing";
import { useApp } from "@/contexts/AppContext";

/** Portada en viñetas, con el autito del logo. Los paneles se recortan en diagonal. */
export default function Hero() {
  const { vehicle, setCreator } = useApp();
  const panel = "absolute overflow-hidden";
  return (
    <section className="relative mx-auto max-w-[1200px] overflow-hidden bg-ambar-400 text-neutral-900">
      <div className="absolute inset-0 hidden sm:block" aria-hidden="true">
        <div className={`${panel} inset-y-0 left-[46%] right-0 bg-neutral-900 [clip-path:polygon(14%_0,100%_0,100%_100%,0_100%)]`} />
        <div className={`${panel} left-[47%] right-[27%] top-0 h-[49%] bg-[#4fa9d8] [clip-path:polygon(28%_0,100%_0,84%_100%,14%_100%)]`}>
          <div className="absolute inset-x-0 bottom-0 h-1/4 bg-[#55585e]" /><CarDrawing tipo="SUV" color="#f3f4f6" className="absolute bottom-[4%] left-[16%] w-[70%]" />
        </div>
        <div className={`${panel} right-0 top-0 h-[49%] w-[31%] bg-[#e9ecef] [clip-path:polygon(17%_0,100%_0,100%_100%,3%_100%)]`}><PartDrawing nombre="Radiador" className="absolute left-[24%] top-[7%] h-[46%]" /></div>
        <div className={`${panel} bottom-0 left-[46%] right-0 h-[49.5%] bg-[#c9352b] [clip-path:polygon(7%_0,100%_0,100%_100%,1%_100%)]`}>
          <div className="absolute inset-x-0 bottom-0 h-[42%] bg-[#33363b]" /><CarDrawing tipo="Sedán" color="#2f6fb5" className="absolute bottom-[24%] left-[10%] w-[42%]" />
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="" className="absolute bottom-[13%] right-[3%] h-[62%] w-auto" />
      </div>
      <div className="relative px-5 pb-24 pt-8 sm:w-[47%] sm:px-10 sm:pb-24 sm:pt-12 lg:min-h-[430px] lg:pl-16 lg:pt-16">
        <h1 className="font-titular text-[44px] uppercase leading-[.95] sm:text-[48px] lg:text-[68px]">Compara antes de comprar</h1>
        <p className="mt-3 max-w-sm text-xl font-medium">Precios de repuestos de cada tienda, en un solo lugar.</p>
        <CarDrawing tipo="Sedán" color="#c9352b" className="absolute bottom-[50px] right-3 w-28 sm:hidden" />
        <div className="mt-5">
          {vehicle
            ? <Link href="/buscar" className="btn bg-neutral-900 text-white hover:bg-neutral-700">Repuestos para mi {vehicle.modelo}</Link>
            : <button className="btn bg-neutral-900 text-white hover:bg-neutral-700" onClick={() => setCreator("nuevo")}>Agregar mi auto</button>}
        </div>
      </div>
    </section>
  );
}
