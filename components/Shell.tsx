"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Car, Home, Wrench } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import Mascot from "./Mascot";
import Logo from "./Logo";
import Servicios from "./Servicios";
import { Helmet } from "./Helmet";
import CarCreator from "./CarCreator";
import VehicleBar from "./VehicleBar";
import Ad from "./Ad";
import ComoFunciona from "./ComoFunciona";

// Máximo tres secciones en la barra (abajo en celular, al lado en computador).
const nav = [["/", "Inicio", Home], ["/lista", "Repuestos", Wrench], ["/garage", "Mi Garage", Car]] as const;
const repuestos = [["/lista", "Mi lista y compra"], ["/comparador", "Comparador"], ["/cotizaciones", "Cotizaciones"], ["/buscar", "Buscar"]] as const;
const enRepuestos = (path: string) => repuestos.some(([href]) => href === path);

export default function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const { ready, toast, vehicle, prefs } = useApp();
  const activo = (href: string) => path === href || (href === "/lista" && enRepuestos(path));
  const [tema, setTema] = useState("limpio");
  useEffect(() => { document.documentElement.dataset.tema = tema; }, [tema]);
  const selector = (
    <div className="flex items-center gap-1 text-xs font-bold text-side-fg" role="group" aria-label="Estilo de colores">
      <span className="opacity-70">Estilo:</span>
      {[["limpio", "Limpio"], ["carteles", "Carteles"]].map(([id, label]) => (
        <button key={id} aria-pressed={tema === id} onClick={() => setTema(id)} className={`rounded-full border border-current px-2.5 py-1 ${tema === id ? "bg-ambar-400 text-neutral-900" : ""}`}>{label}</button>
      ))}
    </div>
  );
  return (
    <div className="min-h-screen lg:pl-60">
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col gap-1 overflow-y-auto border-r border-slate-200 bg-side p-4 lg:flex">
        <Link href="/" className="mb-4 flex items-center gap-2 text-lg font-extrabold text-side-fg"><Logo size={52} /></Link>
        {nav.map(([href, label, Icon]) => (
          <Link key={href} href={href} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold ${activo(href) ? "bg-ambar-400 text-neutral-900" : "text-side-fg hover:bg-ambar-400/20"}`}><Icon size={18} />{label}</Link>
        ))}
        <div className="mt-auto pt-3">{selector}</div>
        {prefs.casco && <Link href="/garage" className="mb-2 flex items-center gap-2 text-sm font-extrabold text-side-fg"><Helmet casco={prefs.casco} size={36} />{prefs.alias || "Mi casco"}</Link>}
        {vehicle && <p className="rounded-xl bg-ambar-400/20 p-3 text-xs text-side-fg">Nave activa<br /><b>{vehicle.marca} {vehicle.modelo} {vehicle.anio}</b></p>}
      </aside>
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-side lg:hidden">
        <Link href="/" className="flex items-center gap-2 px-4 pt-2 font-extrabold text-side-fg"><Logo size={40} /></Link>
        <div className="px-3 pb-2">{selector}</div>
      </header>
      <main className="mx-auto max-w-6xl p-4 pb-28 lg:p-8 lg:pt-16">
        {ready ? <>{enRepuestos(path) && (
          <nav aria-label="Repuestos" className="mb-3 flex flex-wrap gap-1">
            {repuestos.map(([href, label]) => <Link key={href} href={href} className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold ${path === href ? "bg-petroleo-800 text-white" : "bg-white"}`}>{label}</Link>)}
          </nav>
        )}{path !== "/" && path !== "/garage" && path !== "/sumate" && !path.startsWith("/servicios") && <VehicleBar />}{children}<Ad key={path} slot={path.length} /></> : <div className="flex flex-col items-center gap-3 py-24"><Mascot size={120} className="animate-bounce" /><p className="font-bold">Llamando a las tiendas… (ojalá no estén almorzando).</p></div>}
      </main>
      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-3 border-t border-petroleo-100 bg-white lg:hidden">
        {nav.map(([href, label, Icon]) => (
          <Link key={href} href={href} className={`flex flex-col items-center gap-0.5 py-2 text-[10px] font-bold ${activo(href) ? "text-ambar-700" : "text-petroleo-600"}`}><Icon size={20} />{label}</Link>
        ))}
      </nav>
      {ready && <ComoFunciona />}
      {ready && <Servicios />}
      {ready && <CarCreator />}
      {toast && <div role="status" className="fixed bottom-20 left-1/2 z-50 w-max max-w-[90vw] -translate-x-1/2 rounded-xl bg-petroleo-900 px-4 py-3 text-sm font-bold text-white shadow-suave lg:bottom-6">{toast}</div>}
    </div>
  );
}
