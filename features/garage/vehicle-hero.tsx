"use client";
import Link from "next/link";
import { CarArt } from "@/components/brand/art";
import { Card, HealthGauge } from "@/components/ui/bits";
import { useApp } from "@/contexts/app-state";
import { healthScore, profileCompletion } from "@/services/reminders";
import type { Vehicle } from "@/types";
import { today } from "@/utils/dates";
import { formatPlate } from "@/utils/plate";

export function VehicleHero({ vehicle }: { vehicle: Vehicle }) {
  const { vehicleReminders } = useApp();
  const health = healthScore(vehicleReminders, vehicle, today());
  const profile = profileCompletion(vehicle, vehicleReminders);
  const reminderStep = profile.next?.includes("revisión");
  return (
    <Card featured className="grid gap-5 sm:grid-cols-[auto_1fr] sm:items-center">
      <div className="flex items-center gap-4">
        <CarArt color={vehicle.color} className="w-36 shrink-0 sm:w-48" label={`${vehicle.model}`} />
        <div>
          <h2 className="text-3xl">{vehicle.nickname || `Tu ${vehicle.model}`}</h2>
          <p className="font-semibold">{vehicle.model} {vehicle.year}{vehicle.phase && ` · ${vehicle.phase}`}</p>
          <p className="mt-1 inline-block rounded-md border-2 border-black px-2 font-bold tracking-wide">{formatPlate(vehicle.plate)}</p>
        </div>
      </div>
      <div className="grid gap-2">
        <HealthGauge value={health} label="Salud del auto" />
        {profile.percent < 100 && (
          <p>
            Tu nave está {profile.percent}% configurada.{" "}
            <Link className="inline-block py-1 font-bold underline underline-offset-4" href={reminderStep ? "/recordatorios" : `/guardar-auto?editar=${vehicle.id}`}>{profile.next}</Link>
          </p>
        )}
      </div>
    </Card>
  );
}
