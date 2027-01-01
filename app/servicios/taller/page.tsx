/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, MapPin, MessageCircle, Plus } from "lucide-react";
import { Header } from "@/components/ui";
import { CONTACTO, TALLERES, waLink } from "@/config";

export const metadata: Metadata = { title: "Talleres mecánicos · ChoqueCTM", description: "Elige un taller colaborador de ChoqueCTM para tu auto." };

/** Lista para elegir taller. Cada taller nuevo de config.ts aparece solo. */
export default function Talleres() {
  return (
    <>
      <Header title="Elige tu taller" sub="Talleres que trabajan con ChoqueCTM." />
      <ul className="mt-4 grid gap-4 lg:grid-cols-2">
        {TALLERES.map((t) => (
          <li key={t.id}>
            <Link href={`/colaboradores/${t.id}`} className="group flex h-full flex-col overflow-hidden rounded-lg bg-carta hover:bg-petroleo-50">
              <span className="relative block h-52 overflow-hidden sm:h-64" style={{ background: t.color }}>
                {t.foto && <img src={t.foto} alt={`Entrada de ${t.nombre}`} className="size-full object-cover transition-transform duration-300 group-hover:scale-105" />}
                {t.logo && <img src={t.logo} alt="" className="absolute bottom-3 left-3 size-20 rounded bg-white object-contain p-1" />}
              </span>
              <span className="flex flex-1 flex-col p-5">
                <b className="text-2xl leading-tight">{t.nombre}</b>
                <span className="mt-1 block text-petroleo-600">{t.detalle}</span>
                {t.direccion && <span className="mt-3 flex gap-2"><MapPin size={22} className="shrink-0 text-ambar-500" />{t.direccion}</span>}
                <span className="mt-3 block">{t.hace.slice(0, 5).join(" · ")}{t.hace.length > 5 && ` y ${t.hace.length - 5} más`}</span>
                <span className="mt-auto pt-5"><span className="btn-primary w-full">Elegir este taller<ChevronRight size={18} /></span></span>
              </span>
            </Link>
          </li>
        ))}
        {/* Mismo tamaño que la tarjeta de un taller: es el lugar libre para el próximo. */}
        <li className="flex flex-col overflow-hidden rounded-lg border-2 border-dashed border-ambar-400 bg-carta">
          <Link href={`/sumate?tipo=servicio&ofrece=${encodeURIComponent("Taller mecánico")}`} className="group flex h-52 flex-col items-center justify-center gap-3 bg-petroleo-50 text-xl font-bold sm:h-64">
            <span className="grid size-24 place-items-center rounded-full bg-ambar-400 text-neutral-900 transition-transform duration-300 group-hover:scale-110"><Plus size={56} strokeWidth={2.5} /></span>
            Agregar taller
          </Link>
          <div className="flex flex-1 flex-col p-5">
            <h2 className="text-2xl font-bold leading-tight">¿Tienes un taller?</h2>
            <p className="mt-1 text-petroleo-600">Súmate a ChoqueCTM y aparece aquí.</p>
            <p className="mt-3 flex gap-2"><MessageCircle size={22} className="shrink-0 text-ambar-500" />{CONTACTO.whatsapp}</p>
            <p className="mt-3">Tu propia página · Botón a tu WhatsApp · Te ven personas que buscan taller</p>
            <div className="mt-auto pt-5"><a className="btn-primary w-full" target="_blank" rel="noreferrer" href={waLink("Hola, quiero sumar mi taller a ChoqueCTM. ¿Conversamos los términos?")}><MessageCircle size={18} />Conversemos por WhatsApp</a></div>
          </div>
        </li>
      </ul>
    </>
  );
}
