"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Car, ClipboardList, Heart, Home, Menu, Moon, Scale, Sun, X } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { MENU_SERVICIOS } from "@/services/servicios";
import CarCreator from "./CarCreator";
import { CATEGORIAS, urlCategoria } from "./categorias";
import { Bandeja, useBandeja } from "./Comparar";
import Footer from "./Footer";
import Logo from "./Logo";
import SearchBox from "./SearchBox";
import Servicios from "./Servicios";
import VehicleBar from "./VehicleBar";

const nav = [["/", "Inicio", Home], ["/lista", "Mi lista", ClipboardList], ["/garage", "Mi auto", Car]] as const;
const compra = [["/lista", "Mi lista"], ["/comparar", "Comparar productos"], ["/comparador", "Comparar tiendas"], ["/cotizaciones", "Cotizaciones"]] as const;
const enCompra = (path: string) => compra.some(([href]) => href === path);

export default function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const { ready, toast, vehicle, items } = useApp();
  const activo = (href: string) => path === href || (href === "/lista" && enCompra(path));
  const bandeja = useBandeja();
  const [claro, setClaro] = useState(false);
  const [menu, setMenu] = useState(false);
  useEffect(() => setClaro(document.documentElement.dataset.tema === "claro"), []);
  useEffect(() => setMenu(false), [path]);
  const cambiarTema = () => {
    const c = !claro;
    setClaro(c);
    document.documentElement.dataset.tema = c ? "claro" : "oscuro";
    try { localStorage.setItem("choquectm:tema", c ? "claro" : "oscuro"); } catch { /* sin permiso para guardar */ }
  };
  const icono = "relative flex h-12 min-w-12 items-center justify-center gap-2 rounded px-2 text-white hover:text-ambar-400";
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b-2 border-ambar-400 bg-[#2c2a2a] text-white">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-1 px-2 py-2 sm:px-4 lg:flex-nowrap lg:gap-x-4 lg:py-3">
          <button type="button" className={`${icono} lg:hidden`} aria-label={menu ? "Cerrar menú" : "Abrir menú"} aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</button>
          <Link href="/" aria-label="ChoqueCTM, inicio"><Logo /></Link>
          <div className="order-last mt-2 w-full px-2 pb-1 sm:px-0 lg:order-none lg:mt-0 lg:flex-1 lg:pb-0"><SearchBox /></div>
          <div className="ml-auto flex items-center">
            <Link href="/buscar?siguiendo=si" className={icono} aria-label="Repuestos guardados" title="Guardados"><Heart /></Link>
            <Link href="/comparar" className={`${icono} !hidden lg:!flex`} aria-label="Comparar productos" title="Comparar productos"><Scale /></Link>
            <button type="button" className={icono} onClick={cambiarTema} aria-label={claro ? "Usar fondo oscuro" : "Usar fondo claro"} title={claro ? "Fondo oscuro" : "Fondo claro"}>{claro ? <Moon /> : <Sun />}</button>
            <Link href="/lista" className={`${icono} !hidden lg:!flex`}><ClipboardList />Mi lista{items.length > 0 && <span className="rounded-full bg-ambar-400 px-2 font-semibold text-neutral-900">{items.length}</span>}</Link>
            <Link href="/garage" className={`${icono} !hidden lg:!flex`}><Car /><span className="max-w-32 truncate">{vehicle ? vehicle.modelo : "Mi auto"}</span></Link>
          </div>
        </div>
        <nav aria-label="Categorías" className="hidden bg-barra lg:block">
          <div className="mx-auto flex max-w-[1200px] items-center justify-center px-4 font-medium">
            {CATEGORIAS.map((c) => <Link key={c.zona} href={urlCategoria(c.zona)} className="flex h-12 items-center px-3 hover:text-ambar-400">{c.zona}</Link>)}
            <Servicios />
            <Link href="/emergencia" className="flex h-12 items-center px-3 text-ambar-400 hover:underline">¿Chocaste?</Link>
          </div>
        </nav>
        {menu && (
          <nav aria-label="Menú" className="max-h-[65vh] overflow-y-auto bg-barra px-4 py-2 lg:hidden">
            {[["/comparar", "Comparar productos"], ...CATEGORIAS.map((c) => [urlCategoria(c.zona), c.zona]), ...MENU_SERVICIOS.map((s) => [s.href, s.nombre]), ["/emergencia", "¿Chocaste? Qué hacer"], ["/sumate", "Suma tu negocio"]].map(([href, label]) => (
              <Link key={href} href={href} onClick={() => setMenu(false)} className="flex min-h-12 items-center border-b border-white/10 font-medium">{label}</Link>
            ))}
          </nav>
        )}
      </header>
      <main className={path === "/" ? "flex-1" : "mx-auto w-full max-w-[1200px] flex-1 px-4 py-6"}>
        {ready ? <>
          {enCompra(path) && <>
            <nav aria-label="Mi compra" className="sin-barra mb-4 flex overflow-x-auto border-b border-petroleo-100">
              {compra.map(([href, label]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined} className={`flex min-h-12 items-center whitespace-nowrap border-b-[3px] px-4 font-semibold ${path === href ? "border-ambar-500" : "border-transparent text-petroleo-600"}`}>{label}</Link>)}
            </nav>
            <VehicleBar />
          </>}
          {children}
        </> : <p className="py-24 text-center text-petroleo-600">Cargando…</p>}
      </main>
      <Footer />
      {ready && bandeja && <div className="h-20 bg-[#2c2a2a]" />}
      {ready && <Bandeja />}
      <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-3 border-t border-white/15 bg-[#2c2a2a] text-white lg:hidden">
        {nav.map(([href, label, Icon]) => (
          <Link key={href} href={href} aria-current={activo(href) ? "page" : undefined} className={`flex min-h-14 flex-col items-center justify-center py-1 leading-tight ${activo(href) ? "text-ambar-400" : "text-white/80"}`}><Icon size={22} />{label}</Link>
        ))}
      </nav>
      {ready && <CarCreator />}
      {toast && <div role="status" className={`fixed left-1/2 z-50 w-max max-w-[90vw] -translate-x-1/2 rounded bg-white px-4 py-3 font-semibold text-neutral-900 shadow-xl ${bandeja ? "bottom-36 lg:bottom-24" : "bottom-20 lg:bottom-6"}`}>{toast}</div>}
    </div>
  );
}
