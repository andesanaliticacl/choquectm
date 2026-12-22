"use client";
import { useApp } from "@/contexts/app-state";
import { VehicleForm } from "./vehicle-form";

export function VehicleFormPage({ editId }: { editId?: string }) {
  const { vehicles } = useApp();
  return <VehicleForm key={editId ?? "nuevo"} editing={vehicles.find((v) => v.id === editId)} />;
}
