/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, MapPin } from "lucide-react";
import { Header } from "@/components/ui";
import Unete from "@/components/Unete";
import { TALLERES } from "@/config";

export const metadata: Metadata = { title: "Talleres mecánicos · ChoqueCTM", description: "Elige un taller colaborador de ChoqueCTM para tu auto." };

/** Lista para elegir taller. Cada taller nuevo de config.ts aparece solo. */
export default function Talleres() {
  return (
    <>
      <Header title="Elige tu taller" sub="Talleres que trabajan con ChoqueCTM." />
      <ul className="mt-4 grid items-start gap-4 lg:grid-cols-2">
        {TALLERES.map((t) => (
          <li key={t.id}>
            <Link href={`/colaboradores/${t.id}`} className="group block overflow-hidden rounded-lg bg-carta hover:bg-petroleo-50">
              <span className="relative block h-52 overflow-hidden sm:h-64" style={{ background: t.color }}>
                {t.foto && <img src={t.foto} alt={`Entrada de ${t.nombre}`} className="size-full object-cover transition-transform duration-300 group-hover:scale-105" />}
                {t.logo && <img src={t.logo} alt="" className="absolute bottom-3 left-3 size-20 rounded bg-white object-contain p-1" />}
              </span>
              <span className="block p-5">
                <b className="text-2xl leading-tight">{t.nombre}</b>
                <span className="mt-1 block text-petroleo-600">{t.detalle}</span>
                {t.direccion && <span className="mt-3 flex gap-2"><MapPin size={22} className="shrink-0 text-ambar-500" />{t.direccion}</span>}
                <span className="mt-3 block">{t.hace.slice(0, 5).join(" · ")}{t.hace.length > 5 && ` y ${t.hace.length - 5} más`}</span>
                <span className="btn-primary mt-5 w-full">Elegir este taller<ChevronRight size={18} /></span>
              </span>
            </Link>
          </li>
        ))}
        <li><Unete titulo="¿Tienes un taller?" que="mi taller" sumate={`/sumate?tipo=servicio&ofrece=${encodeURIComponent("Taller mecánico")}`} /></li>
      </ul>
    </>
  );
}
