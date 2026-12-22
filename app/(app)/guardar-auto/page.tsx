import type { Metadata } from "next";
import { VehicleFormPage } from "@/features/garage/vehicle-form-page";

export const metadata: Metadata = { title: "Guardar mi auto" };

export default async function Page({ searchParams }: { searchParams: Promise<{ editar?: string }> }) {
  return <VehicleFormPage editId={(await searchParams).editar} />;
}
