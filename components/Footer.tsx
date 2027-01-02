import Link from "next/link";
import { CONTACTO, MARCHA_BLANCA, waLink } from "@/config";
import { marchaBlanca } from "@/services/marcha";
import { MENU_SERVICIOS } from "@/services/servicios";
import { fecha } from "@/utils/format";
import { CATEGORIAS, urlCategoria } from "./categorias";
import ComoFunciona from "./ComoFunciona";
import Logo from "./Logo";

export default function Footer() {
  const m = marchaBlanca(MARCHA_BLANCA.inicio, MARCHA_BLANCA.meses);
  const a = "flex min-h-11 items-center text-white/80 hover:text-ambar-400";
  return (
    <footer className="mt-14 border-t-2 border-ambar-400 bg-[#2c2a2a] pb-28 text-white lg:pb-8">
      <div className="mx-auto grid max-w-[1200px] gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-white/80">Comparador de repuestos para autos en Chile.{m.dias > 0 && ` En marcha blanca hasta el ${fecha(m.termina)}.`}</p>
        </div>
        <nav aria-label="Categorías"><h2 className="text-lg font-bold">Repuestos</h2>{CATEGORIAS.map((c) => <Link key={c.zona} href={urlCategoria(c.zona)} className={a}>{c.zona}</Link>)}</nav>
        <nav aria-label="Servicios"><h2 className="text-lg font-bold">Servicios</h2>{MENU_SERVICIOS.map((s) => <Link key={s.href} href={s.href} className={a}>{s.nombre}</Link>)}<Link href="/emergencia" className={a}>Qué hacer si chocaste</Link></nav>
        <nav aria-label="ChoqueCTM"><h2 className="text-lg font-bold">ChoqueCTM</h2>
          <ComoFunciona className={a} />
          <Link href="/comparar" className={a}>Comparar productos</Link>
          <Link href="/sumate" className={a}>Suma tu negocio</Link>
          <a className={a} target="_blank" rel="noreferrer" href={waLink("Hola, vengo de ChoqueCTM.")}>WhatsApp {CONTACTO.whatsapp}</a>
          <a className={a} target="_blank" rel="noreferrer" href={`https://instagram.com/${CONTACTO.instagram}`}>Instagram</a>
          <a className={a} href={`mailto:${CONTACTO.email}`}>Correo</a>
        </nav>
      </div>
      <p className="mx-auto max-w-[1200px] px-4 text-white/70">Los precios los publica cada tienda e incluyen IVA. Confirma precio y stock antes de comprar. Los dibujos son referenciales.</p>
    </footer>
  );
}
