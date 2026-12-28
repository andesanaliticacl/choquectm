"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { Search } from "lucide-react";
import { SERVICIOS } from "@/services/servicios";
import Bajadas from "@/components/Bajadas";
import { useIrABuscar } from "@/components/useIrABuscar";
import MarchaBlanca from "@/components/MarchaBlanca";
import CarImage from "@/components/CarImage";
import SearchInput from "@/components/SearchInput";
import { DemoTag } from "@/components/ui";
import { useApp } from "@/contexts/AppContext";
import { clp } from "@/utils/format";

export default function Inicio() {
  const { vehicle, items, result, busqueda, setBusqueda, recordar, setCreator } = useApp();
  const router = useRouter();
  const ir = useIrABuscar();
  const buscar = (e: FormEvent) => { e.preventDefault(); recordar(busqueda); router.push("/buscar"); };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <section className="hero flex flex-col items-center gap-3 rounded-3xl p-6 text-center shadow-suave">
        <h1 className="text-2xl font-extrabold">¿Qué repuesto buscas, panita?</h1>
        {vehicle ? (
          <form onSubmit={buscar} className="flex w-full max-w-md flex-col gap-2 sm:flex-row">
            <SearchInput placeholder="Ej: radiador, óptico, capó" value={busqueda} onChange={setBusqueda} />
            <button className="btn-dark shrink-0"><Search size={16} />Buscar repuesto</button>
          </form>
        ) : <button className="btn-dark" onClick={() => setCreator("nuevo")}>Crear mi auto 🎮</button>}
      </section>

      <Link href="/emergencia" className="flex items-center gap-3 rounded-2xl border-2 border-alerta-600 bg-alerta-50 p-3 font-extrabold text-alerta-600"><span className="text-2xl" aria-hidden="true">🚨</span><span className="flex-1">¿Chocaste? Qué hacer ahora<span className="block text-xs font-bold text-petroleo-600">Pasos, teléfonos de emergencia y grúa.</span></span>›</Link>

      <nav aria-label="Categorías" className="flex flex-wrap justify-center gap-2">
        {[["Carrocería", "🚗"], ["Luces", "💡"], ["Enfriamiento", "🌡️"], ["Dirección", "⚙️"], ["Mecánica", "🔧"]].map(([zona, icono]) => (
          <button type="button" key={zona} className="rounded-full bg-white px-4 py-2 text-xs font-extrabold shadow-suave" onClick={() => ir({ zona })}><span aria-hidden="true">{icono}</span> {zona}</button>
        ))}
      </nav>

      <MarchaBlanca />
      <Bajadas />

      <section aria-label="Servicios" className="grid grid-cols-3 gap-2">
        {SERVICIOS.map((s) => <Link key={s.id} href={`/servicios/${s.id}`} className="card flex flex-col items-center gap-1 p-3 text-center text-xs font-extrabold transition hover:-translate-y-0.5"><span className="text-3xl" aria-hidden="true">{s.icono}</span>{s.nombre}</Link>)}
      </section>

      {vehicle && (
        <section className="card">
          <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-extrabold">{vehicle.marca} {vehicle.modelo} {vehicle.version} · {vehicle.anio}</h2><DemoTag /></div>
          <CarImage vehicle={vehicle} className="mx-auto mt-2 max-w-xs" />
          <div className="my-3 grid grid-cols-3 gap-2 text-center">
            {[["En tu lista", items.length], ["Por cotizar", result.pendientes.length], ["Total compra", clp(result.best.total)]].map(([l, v]) => (
              <div key={l} className="rounded-xl bg-petroleo-50 p-2"><p className="text-lg font-extrabold">{v}</p><p className="text-xs text-petroleo-600">{l}</p></div>
            ))}
          </div>
          <Link href="/lista" className="btn-primary w-full">Ver mi lista y compra</Link>
          <Link href="/garage" className="btn-soft mt-2 w-full">Ir a mi garage</Link>
        </section>
      )}
    </div>
  );
}
