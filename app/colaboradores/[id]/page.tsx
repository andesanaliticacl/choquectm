/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, ExternalLink, MessageCircle } from "lucide-react";
import ProductosDe from "@/components/ProductosDe";
import { COLABORADORES, destino } from "@/config";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => COLABORADORES.map(({ id }) => ({ id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const c = COLABORADORES.find((x) => x.id === id);
  return c ? { title: `${c.nombre} · ChoqueCTM`, description: c.resumen } : {};
}
const digitos = (t: string) => t.replace(/\D/g, "");

/** Página de aterrizaje de un colaborador: resume lo que hace y lleva a su sitio. Los datos están en config.ts. */
export default async function Pagina({ params }: Props) {
  const { id } = await params;
  const c = COLABORADORES.find((x) => x.id === id);
  if (!c) notFound();
  const sitio = destino(c);
  const wsp = c.ventas[0] && `https://wa.me/${digitos(c.ventas[0])}?text=${encodeURIComponent(`Hola ${c.nombre}, los vi en ChoqueCTM. Quiero hacer una consulta.`)}`;
  const enlace = "font-semibold underline underline-offset-4";
  const pendiente = <span className="text-petroleo-600">Por confirmar</span>;
  const boton = "btn border-2 border-white";
  const datos: [string, ReactNode][] = [
    ["Dirección", c.direccion ? <a key="d" className={enlace} target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.direccion)}`}>{c.direccion}</a> : pendiente],
    ...(c.referencia ? [["Referencia", c.referencia] as [string, ReactNode]] : []),
    ["Horario", c.horario ? c.horario.split(" · ").map((h) => <span key={h} className="block">{h}</span>) : pendiente],
    [c.tipo === "tienda" ? "Ventas" : "Teléfono", c.ventas.length ? c.ventas.map((t) => <a key={t} className={`${enlace} flex min-h-11 items-center`} href={`tel:+${digitos(t)}`}>{t}</a>) : pendiente],
    ...(c.atencion ? [["Atención al cliente", <a key="a" className={`${enlace} flex min-h-11 items-center`} href={`tel:+${digitos(c.atencion)}`}>{c.atencion}</a>] as [string, ReactNode]] : []),
    ...(c.correo ? [["Correo", <a key="c" className={`${enlace} flex min-h-11 items-center break-all`} href={`mailto:${c.correo}`}>{c.correo}</a>] as [string, ReactNode]] : []),
    ...(c.instagram ? [["Instagram", <a key="i" className={`${enlace} break-all`} target="_blank" rel="noreferrer" href={`https://www.instagram.com/${c.instagram}/`}>@{c.instagram}</a>] as [string, ReactNode]] : []),
  ];

  return (
    <article>
      <section className="grid overflow-hidden rounded-lg text-white lg:grid-cols-[1.3fr_1fr]" style={{ background: c.color }}>
        <div className="p-6 sm:p-10 lg:py-14">
          <p className="font-medium">{c.detalle} · Trabaja con ChoqueCTM</p>
          <h1 className="mt-2 font-titular text-[42px] uppercase leading-[.95] sm:text-[60px]">{c.nombre}</h1>
          <p className="mt-4 max-w-md text-xl">{c.resumen}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {sitio && <a className={`${boton} bg-white text-neutral-900 hover:bg-neutral-200`} target="_blank" rel="noreferrer" href={sitio.url}>Ir a {sitio.nombre}<ExternalLink size={18} /></a>}
            {wsp && <a className={`${boton} hover:bg-white/15`} target="_blank" rel="noreferrer" href={wsp}><MessageCircle size={18} />WhatsApp</a>}
          </div>
        </div>
        <div className="relative grid min-h-[230px] place-items-center overflow-hidden bg-white p-8">
          <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden="true"><g fill="none" strokeWidth="12"><path stroke="#1a1a1a" d="M20 30h110M180 30h220M0 270h210" /><path stroke={c.color} d="M0 58h230M290 58h110M260 270h140M70 242h330" /></g></svg>
          {c.logo && <img src={c.logo} alt={`Logo de ${c.nombre}`} className="relative max-h-44 w-auto max-w-full bg-white object-contain p-2" />}
        </div>
      </section>

      <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1.3fr_1fr]">
        <section aria-labelledby="t-hace">
          <h2 id="t-hace" className="h2 mb-3">{c.tipo === "tienda" ? "Qué vende" : "Qué hace"}</h2>
          <ul className="grid gap-x-8 sm:grid-cols-2">{c.hace.map((h) => <li key={h} className="flex min-h-14 items-center gap-3 border-b border-petroleo-100 text-lg font-semibold"><Check size={20} className="shrink-0 text-ambar-500" />{h}</li>)}</ul>
          {c.foto && <figure className="mt-8 max-w-md"><img src={c.foto} alt={`Entrada de ${c.nombre}`} className="w-full rounded-lg" /><figcaption className="mt-2 font-semibold">Así se ve la entrada</figcaption></figure>}
        </section>
        <section aria-labelledby="t-datos" className="card">
          <h2 id="t-datos" className="mb-2 text-xl font-bold">Datos</h2>
          <dl>{datos.map(([k, v]) => <div key={k} className="border-t border-petroleo-100 py-3"><dt className="text-petroleo-600">{k}</dt><dd>{v}</dd></div>)}</dl>
        </section>
      </div>

      {c.tipo === "tienda" && <ProductosDe tienda={c.id} />}

      {sitio && (
        <section className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-lg bg-carta p-6">
          <p className="text-xl font-bold">¿Quieres ver más de {c.nombre}?</p>
          <a className="btn-primary w-full sm:w-auto" target="_blank" rel="noreferrer" href={sitio.url}>Ir a {sitio.nombre}<ExternalLink size={18} /></a>
        </section>
      )}
      <p className="mt-6 text-petroleo-600">¿Tienes un negocio automotriz? <Link className={enlace} href="/sumate">Pide tu página aquí</Link></p>
    </article>
  );
}
