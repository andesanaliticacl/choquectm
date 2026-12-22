"use client";
import { useState } from "react";
import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { CarArt } from "@/components/brand/art";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Card, DemoBadge, SectionTitle } from "@/components/ui/bits";
import { ConfirmDialog } from "@/components/ui/dialog";
import { useApp } from "@/contexts/app-state";
import type { Vehicle } from "@/types";
import { VehicleHero } from "./vehicle-hero";
import { ReminderRow } from "@/features/reminders/reminder-row";
import { reminderState } from "@/services/reminders";
import { formatDate, today } from "@/utils/dates";
import { formatCLP } from "@/utils/money";
import { formatPlate } from "@/utils/plate";

export function Garage() {
  const { vehicles, activeId, setActive, removeVehicle, orders, history, vehicle, vehicleReminders } = useApp();
  const [deleting, setDeleting] = useState<Vehicle>();

  if (!vehicles.length) {
    return <EmptyState title="Tu garage está más vacío que la billetera después de un choque."><Button asChild size="lg"><Link href="/guardar-auto">Guardar mi auto</Link></Button></EmptyState>;
  }

  const upcoming = vehicleReminders.filter((r) => r.enabled).map((r) => ({ r, state: reminderState(r, vehicle!, today()) }))
    .sort((a, b) => a.state.urgency - b.state.urgency).slice(0, 3);
  const myOrders = orders.filter((o) => o.vehicleId === activeId);
  const myHistory = history.filter((h) => h.vehicleId === activeId);

  return (
    <div className="grid gap-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl">Mi Garage</h1>
        <Button asChild variant="secondary"><Link href="/guardar-auto"><Plus aria-hidden />Agregar otro auto</Link></Button>
      </div>
      <VehicleHero vehicle={vehicle!} />
      <section>
        <SectionTitle action={<Link href="/recordatorios" className="flex min-h-12 items-center font-bold underline underline-offset-4">Ver todos</Link>}>Lo que viene</SectionTitle>
        <ul className="grid gap-3 md:grid-cols-3">{upcoming.map(({ r, state }) => <li key={r.id}><ReminderRow reminder={r} state={state} /></li>)}</ul>
      </section>
      <SectionTitle>Mis autos</SectionTitle>
      <ul className="-mt-6 grid items-start gap-5 md:grid-cols-2">
        {vehicles.map((v) => {
          const active = v.id === activeId;
          const facts: [string, string][] = [
            ["Versión", [v.version, v.phase].filter(Boolean).join(" · ") || "Por confirmar"], ["Motor", v.engine ?? "Por confirmar"],
            ["VIN", v.vin ?? "Sin agregar"], ["Kilometraje", v.mileageKm === undefined ? "Sin agregar" : `${formatCLP(v.mileageKm).slice(1)} km`], ["Taller", v.workshop],
          ];
          return (
            <li key={v.id}><Card featured={active} className="grid gap-4">
              <div className="flex items-center gap-4">
                <CarArt color={v.color} className="w-24 shrink-0" />
                <div className="min-w-0">
                  <h2 className="break-words text-2xl">{v.nickname || `${v.make} ${v.model}`}</h2>
                  <p className="font-semibold">{v.make} {v.model} {v.year}</p>
                  <p className="font-bold tracking-wide">{formatPlate(v.plate)}</p>
                </div>
              </div>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">{facts.map(([k, val]) => <div key={k} className="contents"><dt className="text-muted">{k}</dt><dd className="break-words font-semibold">{val}</dd></div>)}</dl>
              <div className="flex gap-2">
                {active ? <p className="flex flex-1 items-center font-bold text-green-text">Auto activo</p> : <Button className="flex-1" onClick={() => setActive(v.id)}>Usar este auto</Button>}
                <Button asChild variant="secondary" size="icon"><Link href={`/guardar-auto?editar=${v.id}`} aria-label={`Editar ${v.model}`}><Pencil /></Link></Button>
                <Button variant="secondary" size="icon" aria-label={`Eliminar ${v.model}`} onClick={() => setDeleting(v)}><Trash2 /></Button>
              </div>
            </Card></li>
          );
        })}
      </ul>
      <section>
        <SectionTitle>Historial de tu {vehicle?.nickname || vehicle?.model}</SectionTitle>
        {myOrders.length + myHistory.length ? (
          <ul className="grid gap-3">
            {myOrders.map((o) => (
              <li key={o.id}><Link href={`/compras/listo/${o.id}`} className="flex justify-between gap-4 rounded-2xl border-2 border-line bg-surface p-4 hover:border-black">
                <span><span className="block font-bold">Compra de {o.lines.length} {o.lines.length === 1 ? "pieza" : "piezas"}</span>{formatDate(o.createdAt)} · Demostración</span><span className="price">{formatCLP(o.total)}</span>
              </Link></li>
            ))}
            {myHistory.map((h) => <li key={h.id}><Card className="grid justify-items-start gap-2"><div><p className="font-bold">{h.title}</p><p>{h.detail}</p></div><DemoBadge /></Card></li>)}
          </ul>
        ) : <Card><p>Aquí quedarán tus compras y servicios.</p></Card>}
      </section>
      <ConfirmDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(undefined)} title={`¿Eliminar tu ${deleting?.model ?? "auto"}?`}
        description="También se borran su lista de compra y sus recordatorios. No se puede deshacer." confirmLabel="Eliminar auto" onConfirm={() => deleting && removeVehicle(deleting.id)} />
    </div>
  );
}
