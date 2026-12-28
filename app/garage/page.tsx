"use client";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import CarImage from "@/components/CarImage";
import ClubPiloto from "@/components/ClubPiloto";
import PilotCard from "@/components/PilotCard";
import { categoria } from "@/services/pilot";
import Profile from "@/components/Profile";
import { Empty, Header } from "@/components/ui";

export default function Garage() {
  const { vehicles, vehicle, setActive, removeVehicle, setCreator } = useApp();
  const [tab, setTab] = useState<"autos" | "perfil">("autos");

  return (
    <div>
      <Header title="Mi Garage" sub={tab === "autos" ? "Tus autos quedan guardados en este navegador." : "Tus datos y preferencias."} />
      <div className="mb-4 flex gap-2" role="group" aria-label="Secciones de Mi Garage">
        {([["autos", "Mis vehículos"], ["perfil", "Mi perfil"]] as const).map(([id, label]) => (
          <button key={id} aria-pressed={tab === id} className={tab === id ? "btn-dark" : "btn-soft"} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>
      {tab === "perfil" ? <Profile /> : (
        <>
          {!vehicles.length && <><Empty text="Tu garage está más vacío que la billetera después de un choque." />
            <button onClick={() => setCreator("nuevo")} className="btn-primary mt-3 w-full">Crear mi auto 🎮</button></>}
          <div className={`grid gap-3 ${vehicles.length > 1 ? "md:grid-cols-2" : ""}`}>
            {vehicles.map((v) => (
              <div key={v.id} className={`card ${vehicle?.id === v.id ? "ring-4 ring-ambar-400" : ""}`}>
                <CarImage vehicle={v} className="mb-3" />
                <p className="mb-2 inline-block rounded-full bg-petroleo-800 px-3 py-1 text-xs font-extrabold text-white">{categoria(v).icono} {categoria(v).nombre} · {v.tipo}</p>
                <div className="flex justify-between gap-2"><h2 className="text-lg font-extrabold">{v.marca} {v.modelo}</h2>
                  {vehicle?.id === v.id && <span className="h-fit rounded-full bg-ahorro-50 px-2 py-0.5 text-xs font-bold text-ahorro-600">Activo</span>}</div>
                <dl className="my-3 grid grid-cols-2 gap-2 text-sm">
                  {([["Año", v.anio], ["Versión", v.version], ["Fase", v.fase], ["Motor", v.motor], ["Patente", v.patente], ["VIN", v.vin || "Sin registrar"]] as const).map(([a, b]) => (
                    <div key={a}><dt className="label mb-0">{a}</dt><dd className="break-all font-bold">{b || "—"}</dd></div>
                  ))}
                </dl>
                <div className="flex flex-wrap gap-2">
                  {vehicle?.id !== v.id && <button className="btn-dark" onClick={() => setActive(v.id)}>Usar como activo</button>}
                  <button className="btn-soft" onClick={() => setCreator(v)}><Pencil size={15} />Personalizar</button>
                  <button className="btn-soft text-alerta-600" onClick={() => { if (confirm(`¿Eliminar ${v.marca} ${v.modelo} y su lista?`)) removeVehicle(v.id); }}><Trash2 size={15} />Eliminar</button>
                </div>
              </div>
            ))}
          </div>
          {vehicles.length > 0 && <button onClick={() => setCreator("nuevo")} className="btn-soft my-3 w-full border-dashed"><Plus size={16} />Agregar otro auto</button>}
          <PilotCard />
          <ClubPiloto />
        </>
      )}
    </div>
  );
}
