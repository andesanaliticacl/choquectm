import type { Metadata } from "next";
import { NeedsVehicle } from "@/components/app-shell";
import { CompareStep } from "@/features/comparator/compare-step";

export const metadata: Metadata = { title: "Comparar precios" };

export default function Page() {
  return <NeedsVehicle><CompareStep /></NeedsVehicle>;
}
