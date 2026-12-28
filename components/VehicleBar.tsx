"use client";
import Link from "next/link";
import { FileText, Pencil, Plus, Search } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import CarImage, { CarDrawing } from "@/components/CarImage";
import Select from "@/components/Select";

/** Acceso rápido a tu auto en todas las pantallas. */
export default function VehicleBar() {
  const { vehicle, vehicles, setActive, setCreator, setBusqueda } = useApp();
  if (!vehicle) return (
    <button onClick={() => setCreator("nuevo")} className="btn-primary mb-4 w-full"><Plus size={16} />Crea tu auto y busca repuestos a su medida</button>
  );
  return (
    <section aria-label="Mi auto" className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl bg-panel p-3 text-white shadow-suave">
      <div className="w-20 shrink-0">
        {vehicle.foto ? <CarImage vehicle={vehicle} className="!h-12" /> : <CarDrawing tipo={vehicle.tipo} color={vehicle.color} className="w-full" />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-extrabold uppercase tracking-widest text-ambar-300">Mi auto</p>
        {vehicles.length > 1
          ? <Select className="max-w-60 text-petroleo-900" ariaLabel="Cambiar de auto" value={vehicle.id} options={vehicles.map((v): [string, string] => [v.id, `${v.marca} ${v.modelo} ${v.anio}`])} onChange={setActive} />
          : <p className="truncate font-extrabold">{vehicle.marca} {vehicle.modelo} {vehicle.anio}</p>}
        <p className="text-xs opacity-70">{vehicle.patente}</p>
      </div>
      <div className="flex flex-wrap gap-2 text-xs">
        <Link href="/buscar" onClick={() => setBusqueda("")} className="btn-primary !min-h-9 !px-3"><Search size={14} />Buscar</Link>
        <Link href="/lista#cotizar" className="btn !min-h-9 bg-white !px-3 text-neutral-900"><FileText size={14} />Cotizar</Link>
        <button aria-label="Editar mi auto" onClick={() => setCreator(vehicle)} className="btn !min-h-9 border border-white/30 !px-3"><Pencil size={14} /></button>
        <button aria-label="Crear otro auto" onClick={() => setCreator("nuevo")} className="btn !min-h-9 border border-white/30 !px-3"><Plus size={14} /></button>
      </div>
    </section>
  );
}
