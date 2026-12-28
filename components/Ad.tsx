"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { useApp } from "@/contexts/AppContext";

/** Anunciantes FICTICIOS: solo muestran cómo se vería la publicidad segmentada por vehículo. */
const ADS = [
  { marca: "Frenos El Semáforo", icono: "🛑", titulo: "Pastillas para tu frenada", texto: "Revisa las pastillas antes de que te avisen chillando.", q: "Pastillas de freno" },
  { marca: "Luces La Esquina", icono: "💡", titulo: "Vuelve a ver de noche", texto: "Ópticos y focos que calzan con tu modelo.", q: "Óptico" },
  { marca: "Radiadores Don Frío", icono: "🌡️", titulo: "Que no hierva este verano", texto: "Radiador, condensador y electroventilador.", q: "Radiador" },
  { marca: "Lubricentro La Bajada", icono: "🛢️", titulo: "Le toca mantención", texto: "Filtros de aceite y aire para empezar.", q: "Filtro" },
];

export default function Ad({ slot = 0 }: { slot?: number }) {
  const { vehicle, setBusqueda } = useApp();
  const router = useRouter();
  const [hidden, setHidden] = useState(false);
  if (!vehicle || hidden) return null;
  const ad = ADS[(slot + vehicle.anio) % ADS.length];
  return (
    <aside aria-label="Publicidad de ejemplo" className="relative my-4 flex items-center gap-3 overflow-hidden rounded-2xl border-2 border-dashed border-ambar-500 bg-ambar-50 p-4 pr-10">
      <span className="text-4xl" aria-hidden="true">{ad.icono}</span>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-extrabold uppercase tracking-widest text-ambar-700">Publicidad de ejemplo · {ad.marca} (ficticio)</p>
        <p className="font-extrabold">Como tienes un {vehicle.marca} {vehicle.modelo} {vehicle.anio}: {ad.titulo.toLowerCase()}</p>
        <p className="text-sm text-petroleo-600">{ad.texto}</p>
        <button className="btn-dark mt-2 !min-h-9" onClick={() => { setBusqueda(ad.q); router.push("/buscar"); }}>Ver para mi {vehicle.modelo}</button>
      </div>
      <button aria-label="Cerrar publicidad" className="absolute right-2 top-2 p-1" onClick={() => setHidden(true)}><X size={16} /></button>
    </aside>
  );
}
