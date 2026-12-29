"use client";
import Link from "next/link";
import { FileText, Pencil, Plus, Search } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import CarImage, { CarDrawing } from "@/components/CarImage";
import Select from "@/components/Select";

/** Acceso rápido a tu auto en todas las pantallas. */
export default function VehicleBar() {
  const { vehicle, vehicles, setActive, setCreator } = useApp();
  if (!vehicle) return (
    <button onClick={() => setCreator("nuevo")} className="btn-primary mb-4 w-full"><Plus size={16} />Agregar mi auto</button>
  );
  return (
    <section aria-label="Mi auto" className="mb-4 flex flex-wrap items-center gap-3 rounded-lg bg-panel p-3 text-white">
      <div className="w-20 shrink-0">
        {vehicle.foto ? <CarImage vehicle={vehicle} className="!h-12" /> : <CarDrawing tipo={vehicle.tipo} color={vehicle.color} className="w-full" />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold text-ambar-300">Mi auto</p>
        {vehicles.length > 1
          ? <Select className="max-w-60 text-petroleo-900" ariaLabel="Cambiar de auto" value={vehicle.id} options={vehicles.map((v): [string, string] => [v.id, `${v.marca} ${v.modelo} ${v.anio}`])} onChange={setActive} />
          : <p className="truncate font-bold">{vehicle.marca} {vehicle.modelo} {vehicle.anio}</p>}
        <p className="text-xs opacity-70">{vehicle.patente}</p>
      </div>
      <div className="flex flex-wrap gap-2 text-xs">
        <Link href="/buscar" className="btn-primary !px-3"><Search size={14} />Buscar</Link>
        <Link href="/lista#cotizar" className="btn border border-white/40 !px-3"><FileText size={14} />Cotizar</Link>
        <button aria-label="Editar mi auto" onClick={() => setCreator(vehicle)} className="btn border border-white/30 !px-3"><Pencil size={14} /></button>
        <button aria-label="Crear otro auto" onClick={() => setCreator("nuevo")} className="btn border border-white/30 !px-3"><Plus size={14} /></button>
      </div>
    </section>
  );
}
